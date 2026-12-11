alter table public.events
  add column is_moderated boolean not null default false,
  add constraint events_moderation_requires_withdrawal check (not is_moderated or status = 'unpublished');

create function private.guard_event_moderation()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if not private.is_platform_admin() then raise exception 'event_moderated'; end if;
  return new;
end;
$$;

revoke execute on function private.guard_event_moderation() from public, anon, authenticated;

create trigger events_enforce_moderation before update of status on public.events
for each row when (old.is_moderated and new.status is distinct from old.status)
execute function private.guard_event_moderation();

create or replace function private.set_event_status(p_event_id bigint, p_status public.event_status)
returns void language plpgsql security definer set search_path = '' as $$
declare v_event public.events%rowtype;
begin
  if not private.is_platform_admin() or p_status is null or p_status not in ('unpublished', 'published') then
    raise exception 'forbidden';
  end if;

  select * into v_event from public.events where id = p_event_id for update;
  if not found then raise exception 'event_not_found'; end if;
  if p_status = 'published' and (
    not v_event.is_moderated or not private.is_community_published(v_event.community_id)
  ) then raise exception 'event_not_publishable'; end if;

  update public.events set status = p_status, is_moderated = (p_status = 'unpublished')
  where id = p_event_id;
end;
$$;
