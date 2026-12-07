-- Use an explicit allowlist even on projects where new objects inherit API grants.
revoke all on all tables in schema public from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant usage on schema private to anon, authenticated;

alter table public.institutions enable row level security;
alter table public.campuses enable row level security;
alter table public.institution_email_domains enable row level security;
alter table public.profiles enable row level security;
alter table public.platform_admins enable row level security;
alter table public.topics enable row level security;
alter table public.communities enable row level security;
alter table public.community_campuses enable row level security;
alter table public.community_memberships enable row level security;
alter table public.community_follows enable row level security;
alter table public.community_team_invitations enable row level security;
alter table public.community_applications enable row level security;
alter table public.community_application_campuses enable row level security;
alter table public.community_application_topics enable row level security;
alter table public.events enable row level security;
alter table public.event_audience_institutions enable row level security;
alter table public.registrations enable row level security;
alter table public.event_interests enable row level security;
alter table public.user_topic_interests enable row level security;
alter table public.community_topics enable row level security;
alter table public.event_topics enable row level security;

grant execute on function private.can_view_event(bigint), private.is_community_published(bigint),
  private.event_available_slots(bigint), public.event_available_slots(bigint)
to anon, authenticated;

grant execute on function private.is_platform_admin(), private.can_manage_community(bigint, boolean),
  private.confirmed_email(), private.can_edit_application(bigint),
  private.register_for_event(bigint), private.cancel_registration(bigint),
  private.set_event_audience(bigint, public.event_audience, bigint[]),
  private.create_team_invitation(bigint, text), private.revoke_team_invitation(bigint),
  private.respond_to_team_invitation(bigint, boolean),
  private.change_team_member(bigint, uuid, public.membership_role),
  private.check_in_attendee(bigint, boolean), private.list_event_registrants(bigint),
  private.event_interest_count(bigint),
  private.approve_community_application(bigint, text, public.community_kind),
  private.reject_community_application(bigint),
  private.set_community_status(bigint, public.community_status),
  private.set_event_status(bigint, public.event_status),
  public.register_for_event(bigint), public.cancel_registration(bigint),
  public.set_event_audience(bigint, public.event_audience, bigint[]),
  public.create_team_invitation(bigint, text), public.revoke_team_invitation(bigint),
  public.accept_team_invitation(bigint), public.decline_team_invitation(bigint),
  public.change_team_member(bigint, uuid, public.membership_role), public.leave_community_team(bigint),
  public.check_in_attendee(bigint, boolean), public.list_event_registrants(bigint),
  public.event_interest_count(bigint),
  public.approve_community_application(bigint, text, public.community_kind),
  public.reject_community_application(bigint),
  public.set_community_status(bigint, public.community_status),
  public.set_event_status(bigint, public.event_status)
to authenticated;

grant select on public.institutions, public.campuses, public.topics, public.communities,
  public.community_campuses, public.community_topics, public.events,
  public.event_topics, public.event_audience_institutions to anon, authenticated;

grant select on public.profiles, public.community_memberships, public.community_follows,
  public.community_team_invitations, public.community_applications,
  public.community_application_campuses, public.community_application_topics,
  public.registrations, public.user_topic_interests, public.event_interests to authenticated;

grant update (full_name, avatar_url, bio, academic_affiliation, faculty, career, campus_id)
  on public.profiles to authenticated;
grant update (name, description, contact_email, links, logo_url, banner_url)
  on public.communities to authenticated;
grant insert (community_name, description, kind, justification) on public.community_applications to authenticated;
grant insert (community_id) on public.community_follows to authenticated;
grant insert (topic_id) on public.user_topic_interests to authenticated;
grant insert (event_id) on public.event_interests to authenticated;
grant delete on public.community_follows, public.user_topic_interests, public.event_interests to authenticated;
grant insert, delete on public.community_application_campuses, public.community_application_topics,
  public.community_topics, public.event_topics to authenticated;
grant insert (slug, name, parent_id), update (slug, name, parent_id) on public.topics to authenticated;
grant insert (community_id, title, description, starts_at, ends_at, format, location, online_url,
  status, visibility, attendance_mode, external_registration_url, capacity, cover_url, campus_id)
  on public.events to authenticated;
grant update (title, description, starts_at, ends_at, format, location, online_url, status, visibility,
  attendance_mode, external_registration_url, capacity, cover_url, campus_id)
  on public.events to authenticated;

create policy institutions_read on public.institutions for select to anon, authenticated using (true);
create policy campuses_read on public.campuses for select to anon, authenticated using (true);
create policy topics_read on public.topics for select to anon, authenticated using (true);
create policy topics_insert on public.topics for insert to authenticated with check ((select private.is_platform_admin()));
create policy topics_update on public.topics for update to authenticated
  using ((select private.is_platform_admin())) with check ((select private.is_platform_admin()));

create policy profiles_read_own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy communities_public on public.communities for select to anon, authenticated
  using (status = 'published');
create policy communities_staff on public.communities for select to authenticated
  using (private.can_manage_community(id) or (select private.is_platform_admin()));
create policy communities_update_owner on public.communities for update to authenticated
  using (private.can_manage_community(id, true)) with check (private.can_manage_community(id, true));

create policy community_campuses_visible on public.community_campuses for select to anon, authenticated
  using (exists (select 1 from public.communities where id = community_id));
create policy community_topics_visible on public.community_topics for select to anon, authenticated
  using (exists (select 1 from public.communities where id = community_id));
create policy community_topics_insert on public.community_topics for insert to authenticated
  with check (private.can_manage_community(community_id, true));
create policy community_topics_delete on public.community_topics for delete to authenticated
  using (private.can_manage_community(community_id, true));

create policy memberships_read on public.community_memberships for select to authenticated
  using (user_id = (select auth.uid()) or private.can_manage_community(community_id, true));
create policy follows_read on public.community_follows for select to authenticated
  using (user_id = (select auth.uid()));
create policy follows_add on public.community_follows for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_community_published(community_id));
create policy follows_remove on public.community_follows for delete to authenticated
  using (user_id = (select auth.uid()));

create policy invitations_read on public.community_team_invitations for select to authenticated
  using (private.can_manage_community(community_id, true) or invited_email = (select private.confirmed_email()));

create policy applications_read on public.community_applications for select to authenticated
  using (applicant_id = (select auth.uid()) or (select private.is_platform_admin()));
create policy applications_submit on public.community_applications for insert to authenticated
  with check (applicant_id = (select auth.uid()));
create policy proposed_campuses_read on public.community_application_campuses for select to authenticated
  using (exists (select 1 from public.community_applications where id = application_id));
create policy proposed_campuses_add on public.community_application_campuses for insert to authenticated
  with check (private.can_edit_application(application_id));
create policy proposed_campuses_remove on public.community_application_campuses for delete to authenticated
  using (private.can_edit_application(application_id));
create policy proposed_topics_read on public.community_application_topics for select to authenticated
  using (exists (select 1 from public.community_applications where id = application_id));
create policy proposed_topics_add on public.community_application_topics for insert to authenticated
  with check (private.can_edit_application(application_id));
create policy proposed_topics_remove on public.community_application_topics for delete to authenticated
  using (private.can_edit_application(application_id));

-- Keep the discovery predicates on the scanned row so the discovery index remains usable.
create policy events_public on public.events for select to anon, authenticated using (
  status in ('published', 'canceled') and visibility = 'public'
  and private.is_community_published(community_id)
);
create policy events_signed_in on public.events for select to authenticated using (
  (select auth.uid()) is not null and status in ('published', 'canceled') and visibility = 'authenticated'
  and private.is_community_published(community_id)
);
create policy events_staff on public.events for select to authenticated
  using (private.can_manage_community(community_id) or (select private.is_platform_admin()));
create policy events_create on public.events for insert to authenticated with check (
  private.can_manage_community(community_id) and (status <> 'published' or private.is_community_published(community_id))
);
create policy events_edit on public.events for update to authenticated
  using (private.can_manage_community(community_id)) with check (
    private.can_manage_community(community_id) and (status <> 'published' or private.is_community_published(community_id))
  );

create policy event_audience_visible on public.event_audience_institutions for select to anon, authenticated
  using (exists (select 1 from public.events where id = event_id));
create policy event_topics_visible on public.event_topics for select to anon, authenticated
  using (exists (select 1 from public.events where id = event_id));
create policy event_topics_add on public.event_topics for insert to authenticated
  with check (exists (select 1 from public.events where id = event_id and private.can_manage_community(community_id)));
create policy event_topics_remove on public.event_topics for delete to authenticated
  using (exists (select 1 from public.events where id = event_id and private.can_manage_community(community_id)));

create policy registrations_read_own on public.registrations for select to authenticated
  using (user_id = (select auth.uid()));

create policy event_interests_read on public.event_interests for select to authenticated
  using (user_id = (select auth.uid()));
create policy event_interests_add on public.event_interests for insert to authenticated
  with check (user_id = (select auth.uid()) and private.can_view_event(event_id));
create policy event_interests_remove on public.event_interests for delete to authenticated
  using (user_id = (select auth.uid()) and private.can_view_event(event_id));

create policy user_topic_interests_read on public.user_topic_interests for select to authenticated
  using (user_id = (select auth.uid()));
create policy user_topic_interests_add on public.user_topic_interests for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy user_topic_interests_remove on public.user_topic_interests for delete to authenticated
  using (user_id = (select auth.uid()));
