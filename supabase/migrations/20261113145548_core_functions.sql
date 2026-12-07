-- Policy helpers are outside the Data API schemas.
create function private.is_platform_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.platform_admins where user_id = (select auth.uid()));
$$;

create function private.can_manage_community(p_community_id bigint, p_owner_only boolean default false)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_memberships
    where community_id = p_community_id and user_id = (select auth.uid())
      and (not p_owner_only or role = 'owner')
  );
$$;

create function private.is_community_published(p_community_id bigint)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.communities where id = p_community_id and status = 'published'
  );
$$;

create function private.confirmed_email()
returns text language sql stable security definer set search_path = '' as $$
  select lower(btrim(email)) from auth.users
  where id = (select auth.uid()) and email_confirmed_at is not null;
$$;

create function private.can_view_event(p_event_id bigint)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.events e where e.id = p_event_id and (
      (e.status in ('published', 'canceled')
        and (e.visibility = 'public' or (select auth.uid()) is not null)
        and private.is_community_published(e.community_id))
      or private.can_manage_community(e.community_id)
      or (select private.is_platform_admin())
    )
  );
$$;

create function private.sync_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_institution bigint;
  v_domain text := split_part(lower(btrim(new.email)), '@', 2);
begin
  if new.email_confirmed_at is not null then
    select institution_id into v_institution from public.institution_email_domains
    where domain = v_domain or right(v_domain, length(domain) + 1) = '.' || domain
    order by length(domain) desc limit 1;
  end if;
  insert into public.profiles (id, full_name, verified_institution_id)
  values (new.id, new.raw_user_meta_data ->> 'full_name', v_institution)
  on conflict (id) do update set
    campus_id = case when profiles.verified_institution_id = excluded.verified_institution_id
                     then profiles.campus_id end,
    verified_institution_id = excluded.verified_institution_id;
  return new;
end;
$$;

create trigger on_auth_user_sync
after insert or update of email, email_confirmed_at on auth.users
for each row execute function private.sync_profile();

create function private.guard_profile_campus()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.campus_id is not null and (
    new.verified_institution_id is null or not exists (
      select 1 from public.campuses
      where id = new.campus_id and institution_id = new.verified_institution_id
    )
  ) then raise exception 'invalid_profile_campus' using errcode = '23514'; end if;
  return new;
end;
$$;
create trigger profile_campus_guard before insert or update of campus_id, verified_institution_id
on public.profiles for each row execute function private.guard_profile_campus();

create function private.guard_topic_depth()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(2241205);
  if new.parent_id is not null and (
    exists (select 1 from public.topics where id = new.parent_id and parent_id is not null)
    or exists (select 1 from public.topics where parent_id = new.id)
  ) then raise exception 'topic_depth_exceeded' using errcode = '23514'; end if;
  return new;
end;
$$;
create trigger topic_depth_guard before insert or update of parent_id on public.topics
for each row execute function private.guard_topic_depth();

-- Protect invariants at transaction end, including privileged imports and cascading deletes.
create function private.require_community_campus()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  if tg_table_name = 'communities' then v_id := new.id;
  else v_id := old.community_id;
  end if;
  perform 1 from public.communities where id = v_id for update;
  if found and not exists (select 1 from public.community_campuses where community_id = v_id) then
    raise exception 'community_requires_campus' using errcode = '23514';
  end if;
  return null;
end;
$$;
create constraint trigger community_requires_campus after insert on public.communities
deferrable initially deferred for each row execute function private.require_community_campus();
create constraint trigger community_keeps_campus after delete or update on public.community_campuses
deferrable initially deferred for each row execute function private.require_community_campus();

create function private.require_remaining_owner()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role <> 'owner' then return null; end if;
  perform 1 from public.communities where id = old.community_id for update;
  if found and not exists (
    select 1 from public.community_memberships where community_id = old.community_id and role = 'owner'
  ) then raise exception 'last_owner_cannot_leave' using errcode = '23514'; end if;
  return null;
end;
$$;
create constraint trigger community_keeps_owner after delete or update on public.community_memberships
deferrable initially deferred for each row execute function private.require_remaining_owner();

create function private.require_event_audience()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
  v_audience public.event_audience;
  v_has_institutions boolean;
begin
  if tg_table_name = 'events' then v_id := new.id;
  elsif tg_op = 'DELETE' then v_id := old.event_id;
  else v_id := new.event_id;
  end if;
  select audience into v_audience from public.events where id = v_id for update;
  if not found then return null; end if;
  select exists (select 1 from public.event_audience_institutions where event_id = v_id)
  into v_has_institutions;
  if (v_audience = 'institution_members') <> v_has_institutions then
    raise exception 'invalid_event_audience_institutions' using errcode = '23514';
  end if;
  return null;
end;
$$;
create constraint trigger event_audience_shape after insert or update of audience on public.events
deferrable initially deferred for each row execute function private.require_event_audience();
create constraint trigger event_audience_links_shape after insert or delete on public.event_audience_institutions
deferrable initially deferred for each row execute function private.require_event_audience();

create function private.guard_audience_links()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  if tg_op = 'UPDATE' then raise exception 'replace_audience_links_instead'; end if;
  if tg_op = 'DELETE' then v_id := old.event_id; else v_id := new.event_id; end if;
  perform 1 from public.events where id = v_id for update;
  if found and exists (
    select 1 from public.registrations where event_id = v_id and status = 'registered'
  ) then raise exception 'event_has_confirmations'; end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
create trigger event_audience_links_guard before insert or update or delete on public.event_audience_institutions
for each row execute function private.guard_audience_links();

create function private.guard_event_changes()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_count bigint;
begin
  select count(*) into v_count from public.registrations where event_id = new.id and status = 'registered';
  if v_count > 0 and (new.starts_at, new.audience, new.attendance_mode)
      is distinct from (old.starts_at, old.audience, old.attendance_mode) then
    raise exception 'event_has_confirmations';
  end if;
  if new.capacity is not null and new.capacity < v_count then
    raise exception 'capacity_below_registrations';
  end if;
  if v_count > 0 and old.status = 'published' and new.status = 'draft' then
    raise exception 'event_has_confirmations';
  end if;
  return new;
end;
$$;
create trigger events_guard_changes before update of starts_at, audience, attendance_mode, capacity, status
on public.events for each row execute function private.guard_event_changes();

create function private.cancel_withdrawn_event_registrations()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('unpublished', 'canceled') and new.status <> old.status then
    update public.registrations set status = 'canceled', canceled_at = clock_timestamp()
    where event_id = new.id and status = 'registered' and not attended;
  end if;
  return null;
end;
$$;
create trigger events_cancel_withdrawn_registrations after update of status on public.events
for each row execute function private.cancel_withdrawn_event_registrations();

create function private.register_for_event(p_event_id bigint)
returns public.registrations language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_event public.events;
  v_reg public.registrations;
  v_institution bigint;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select * into v_event from public.events where id = p_event_id for update;
  if not found or v_event.status <> 'published' or not private.is_community_published(v_event.community_id) then
    raise exception 'event_not_available';
  end if;
  if v_event.attendance_mode <> 'in_app' then raise exception 'registration_not_available_in_app'; end if;
  if v_event.starts_at <= clock_timestamp() then raise exception 'registration_closed'; end if;
  select verified_institution_id into v_institution from public.profiles where id = v_uid;
  if (v_event.audience = 'any_university' and v_institution is null)
     or (v_event.audience = 'institution_members' and not exists (
       select 1 from public.event_audience_institutions
       where event_id = p_event_id and institution_id = v_institution
     )) then raise exception 'not_eligible'; end if;
  if exists (select 1 from public.registrations
             where event_id = p_event_id and user_id = v_uid and status = 'registered') then
    raise exception 'already_registered';
  end if;
  if v_event.capacity is not null and (
    select count(*) from public.registrations where event_id = p_event_id and status = 'registered'
  ) >= v_event.capacity then raise exception 'event_full'; end if;
  insert into public.registrations (event_id, user_id) values (p_event_id, v_uid)
  on conflict (event_id, user_id) do update set
    status = 'registered', created_at = clock_timestamp(), canceled_at = null,
    attended = false, checked_in_at = null
  returning * into v_reg;
  return v_reg;
end;
$$;

create function private.cancel_registration(p_event_id bigint)
returns public.registrations language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_start timestamptz;
  v_reg public.registrations;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select starts_at into v_start from public.events where id = p_event_id for update;
  if not found or v_start <= clock_timestamp() then raise exception 'registration_not_cancelable'; end if;
  update public.registrations set status = 'canceled', canceled_at = clock_timestamp()
  where event_id = p_event_id and user_id = v_uid and status = 'registered'
  returning * into v_reg;
  if not found then raise exception 'registration_not_cancelable'; end if;
  return v_reg;
end;
$$;

create function private.set_event_audience(
  p_event_id bigint, p_audience public.event_audience, p_institution_ids bigint[] default '{}'
)
returns void language plpgsql security definer set search_path = '' as $$
declare v_event public.events;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select * into v_event from public.events where id = p_event_id for update;
  if not found or not private.can_manage_community(v_event.community_id) then raise exception 'forbidden'; end if;
  if p_audience is null or p_institution_ids is null
    or ((p_audience = 'institution_members') <> (cardinality(p_institution_ids) > 0)) then
    raise exception 'invalid_event_audience_institutions' using errcode = '23514';
  end if;
  if v_event.audience = p_audience and array(
    select institution_id from public.event_audience_institutions where event_id = p_event_id order by institution_id
  ) = array(select distinct id from unnest(p_institution_ids) as t(id) order by id) then return; end if;
  if exists (select 1 from public.registrations where event_id = p_event_id and status = 'registered') then
    raise exception 'event_has_confirmations';
  end if;
  delete from public.event_audience_institutions where event_id = p_event_id;
  insert into public.event_audience_institutions (event_id, institution_id)
  select distinct p_event_id, id from unnest(p_institution_ids) as t(id);
  update public.events set audience = p_audience where id = p_event_id;
end;
$$;

create function private.create_team_invitation(p_community_id bigint, p_email text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(p_email));
  v_id bigint;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  perform 1 from public.communities where id = p_community_id for update;
  if not found or not private.can_manage_community(p_community_id, true) then raise exception 'forbidden'; end if;
  if v_email is null or length(v_email) > 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+$' then
    raise exception 'invalid_invitation';
  end if;
  insert into public.community_team_invitations (community_id, invited_email)
  values (p_community_id, v_email) on conflict (community_id, invited_email) where status = 'pending'
  do nothing returning id into v_id;
  if not found then raise exception 'invitation_unavailable'; end if;
  return v_id;
end;
$$;

create function private.respond_to_team_invitation(p_id bigint, p_accept boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_invite public.community_team_invitations;
  v_community bigint;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select i.community_id into v_community from public.community_team_invitations i
  where id = p_id and status = 'pending' and invited_email = private.confirmed_email();
  if not found then raise exception 'invitation_unavailable'; end if;
  -- Lock the verified address before the community to match account deletion's lock order.
  select lower(btrim(email)) into v_email from auth.users
  where id = v_uid and email_confirmed_at is not null for share;
  perform 1 from public.communities where id = v_community for update;
  update public.community_team_invitations
  set status = case when p_accept then 'accepted'::public.invitation_status else 'declined'::public.invitation_status end,
      responded_at = clock_timestamp()
  where id = p_id and status = 'pending' and invited_email = v_email returning * into v_invite;
  if not found then raise exception 'invitation_unavailable'; end if;
  if p_accept then
    insert into public.community_memberships (community_id, user_id, role)
    values (v_community, v_uid, v_invite.role) on conflict do nothing;
    insert into public.community_follows (community_id, user_id)
    values (v_community, v_uid) on conflict do nothing;
  end if;
end;
$$;

create function private.revoke_team_invitation(p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare v_community bigint;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select community_id into v_community from public.community_team_invitations where id = p_id;
  if not found or not private.can_manage_community(v_community, true) then
    raise exception 'invitation_unavailable';
  end if;
  perform 1 from public.communities where id = v_community for update;
  if not private.can_manage_community(v_community, true) then raise exception 'invitation_unavailable'; end if;
  update public.community_team_invitations set status = 'revoked', responded_at = clock_timestamp()
  where id = p_id and status = 'pending';
  if not found then raise exception 'invitation_unavailable'; end if;
end;
$$;

create function private.change_team_member(
  p_community_id bigint, p_user_id uuid, p_role public.membership_role
)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_old_role public.membership_role;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  perform 1 from public.communities where id = p_community_id for update;
  if not found or (not (v_uid is not distinct from p_user_id and p_role is null)
      and not private.can_manage_community(p_community_id, true)) then raise exception 'forbidden'; end if;
  select role into v_old_role from public.community_memberships
  where community_id = p_community_id and user_id = p_user_id;
  if not found then raise exception 'not_a_team_member'; end if;
  if v_old_role = 'owner' and p_role is distinct from 'owner' and not exists (
    select 1 from public.community_memberships
    where community_id = p_community_id and user_id <> p_user_id and role = 'owner'
  ) then raise exception 'last_owner_cannot_leave'; end if;
  if p_role is null then
    delete from public.community_memberships where community_id = p_community_id and user_id = p_user_id;
  else
    update public.community_memberships set role = p_role
    where community_id = p_community_id and user_id = p_user_id;
  end if;
end;
$$;

create function private.check_in_attendee(p_registration_id bigint, p_attended boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_event public.events;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select e.* into v_event from public.events e
  join public.registrations r on r.event_id = e.id
  where r.id = p_registration_id and private.can_manage_community(e.community_id)
  for update of e;
  if not found then raise exception 'forbidden'; end if;
  if v_event.starts_at > clock_timestamp() or v_event.status <> 'published' then
    raise exception 'check_in_not_available';
  end if;
  update public.registrations set attended = p_attended,
    checked_in_at = case when p_attended then coalesce(checked_in_at, clock_timestamp()) end
  where id = p_registration_id and status = 'registered';
  if not found then raise exception 'registration_not_available'; end if;
end;
$$;

create function private.list_event_registrants(p_event_id bigint)
returns table (full_name text, avatar_url text) language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.events e where e.id = p_event_id and private.can_manage_community(e.community_id)
  ) then raise exception 'forbidden'; end if;
  return query select p.full_name, p.avatar_url from public.registrations r
  join public.profiles p on p.id = r.user_id
  where r.event_id = p_event_id and r.status = 'registered' order by r.id;
end;
$$;

create function private.event_interest_count(p_event_id bigint)
returns bigint language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.events e where e.id = p_event_id and private.can_manage_community(e.community_id)
  ) then raise exception 'forbidden'; end if;
  return (select count(*) from public.event_interests where event_id = p_event_id);
end;
$$;

create function private.event_available_slots(p_event_id bigint)
returns bigint language sql stable security definer set search_path = '' as $$
  select case when e.status <> 'published' or e.starts_at <= now() or not private.is_community_published(e.community_id)
    then 0 else greatest(0, e.capacity - (
      select count(*) from public.registrations r where r.event_id = e.id and r.status = 'registered'
    )) end
  from public.events e where e.id = p_event_id and e.attendance_mode = 'in_app'
    and e.capacity is not null and private.can_view_event(e.id);
$$;

create function private.can_edit_application(p_application_id bigint)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  perform 1 from public.community_applications where id = p_application_id
    and applicant_id = auth.uid() and status = 'pending' for update;
  return found;
end;
$$;

create function private.approve_community_application(
  p_application_id bigint, p_slug text, p_kind public.community_kind default null
)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_app public.community_applications; v_id bigint;
begin
  if not private.is_platform_admin() then raise exception 'forbidden'; end if;
  if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'invalid_slug'; end if;
  select * into v_app from public.community_applications where id = p_application_id for update;
  if not found or v_app.status <> 'pending' then raise exception 'application_not_pending'; end if;
  if not exists (select 1 from public.community_application_campuses where application_id = v_app.id) then
    raise exception 'community_requires_campus';
  end if;
  insert into public.communities (slug, name, description, kind)
  values (p_slug, v_app.community_name, v_app.description, coalesce(p_kind, v_app.kind))
  on conflict (slug) do nothing returning id into v_id;
  if not found then raise exception 'slug_taken'; end if;
  insert into public.community_campuses (community_id, campus_id)
  select v_id, campus_id from public.community_application_campuses where application_id = v_app.id;
  insert into public.community_topics (community_id, topic_id)
  select v_id, topic_id from public.community_application_topics where application_id = v_app.id;
  insert into public.community_memberships (community_id, user_id, role) values (v_id, v_app.applicant_id, 'owner');
  update public.community_applications set status = 'approved', reviewed_by = auth.uid(),
    reviewed_at = clock_timestamp(), created_community_id = v_id where id = v_app.id;
  return v_id;
end;
$$;

create function private.reject_community_application(p_application_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_admin() then raise exception 'forbidden'; end if;
  update public.community_applications set status = 'rejected', reviewed_by = auth.uid(),
    reviewed_at = clock_timestamp() where id = p_application_id and status = 'pending';
  if not found then raise exception 'application_not_pending'; end if;
end;
$$;

create function private.set_community_status(p_community_id bigint, p_status public.community_status)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_admin() then raise exception 'forbidden'; end if;
  update public.communities set status = p_status where id = p_community_id;
  if not found then raise exception 'community_not_found'; end if;
end;
$$;

create function private.set_event_status(p_event_id bigint, p_status public.event_status)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_admin() or p_status <> 'unpublished' then raise exception 'forbidden'; end if;
  update public.events set status = p_status where id = p_event_id;
  if not found then raise exception 'event_not_found'; end if;
end;
$$;

-- Exposed entry points are invokers. Each privileged implementation checks its scope.

create function public.register_for_event(p_event_id bigint)
returns public.registrations language sql security invoker set search_path = '' as $$
  select private.register_for_event(p_event_id);
$$;

create function public.cancel_registration(p_event_id bigint)
returns public.registrations language sql security invoker set search_path = '' as $$
  select private.cancel_registration(p_event_id);
$$;

create function public.set_event_audience(p_event_id bigint, p_audience public.event_audience, p_institution_ids bigint[] default '{}')
returns void language sql security invoker set search_path = '' as $$
  select private.set_event_audience(p_event_id, p_audience, p_institution_ids);
$$;

create function public.create_team_invitation(p_community_id bigint, p_email text)
returns bigint language sql security invoker set search_path = '' as $$
  select private.create_team_invitation(p_community_id, p_email);
$$;

create function public.revoke_team_invitation(p_id bigint)
returns void language sql security invoker set search_path = '' as $$
  select private.revoke_team_invitation(p_id);
$$;

create function public.accept_team_invitation(p_id bigint)
returns void language sql security invoker set search_path = '' as $$
  select private.respond_to_team_invitation(p_id, true);
$$;

create function public.decline_team_invitation(p_id bigint)
returns void language sql security invoker set search_path = '' as $$
  select private.respond_to_team_invitation(p_id, false);
$$;

create function public.change_team_member(p_community_id bigint, p_user_id uuid, p_role public.membership_role)
returns void language sql security invoker set search_path = '' as $$
  select private.change_team_member(p_community_id, p_user_id, p_role);
$$;

create function public.leave_community_team(p_community_id bigint)
returns void language sql security invoker set search_path = '' as $$
  select private.change_team_member(p_community_id, auth.uid(), null);
$$;

create function public.check_in_attendee(p_registration_id bigint, p_attended boolean)
returns void language sql security invoker set search_path = '' as $$
  select private.check_in_attendee(p_registration_id, p_attended);
$$;

create function public.list_event_registrants(p_event_id bigint)
returns table (full_name text, avatar_url text) language sql stable security invoker set search_path = '' as $$
  select * from private.list_event_registrants(p_event_id);
$$;

create function public.event_interest_count(p_event_id bigint)
returns bigint language sql stable security invoker set search_path = '' as $$
  select private.event_interest_count(p_event_id);
$$;

create function public.event_available_slots(p_event_id bigint)
returns bigint language sql stable security invoker set search_path = '' as $$
  select private.event_available_slots(p_event_id);
$$;

create function public.approve_community_application(p_application_id bigint, p_slug text, p_kind public.community_kind default null)
returns bigint language sql security invoker set search_path = '' as $$
  select private.approve_community_application(p_application_id, p_slug, p_kind);
$$;

create function public.reject_community_application(p_application_id bigint)
returns void language sql security invoker set search_path = '' as $$
  select private.reject_community_application(p_application_id);
$$;

create function public.set_community_status(p_community_id bigint, p_status public.community_status)
returns void language sql security invoker set search_path = '' as $$
  select private.set_community_status(p_community_id, p_status);
$$;

create function public.set_event_status(p_event_id bigint, p_status public.event_status)
returns void language sql security invoker set search_path = '' as $$
  select private.set_event_status(p_event_id, p_status);
$$;
