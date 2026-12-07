create schema private;

create type public.community_status as enum ('published', 'unpublished');
create type public.community_kind as enum ('student_group', 'academic_group', 'university_unit', 'other');
create type public.event_status as enum ('draft', 'published', 'unpublished', 'canceled');
create type public.event_visibility as enum ('public', 'authenticated');
create type public.event_audience as enum ('public', 'any_university', 'institution_members');
create type public.event_format as enum ('in_person', 'online', 'hybrid');
create type public.membership_role as enum ('owner', 'organizer');
create type public.application_status as enum ('pending', 'approved', 'rejected');
create type public.invitation_status as enum ('pending', 'accepted', 'declined', 'revoked');
create type public.registration_status as enum ('registered', 'canceled');
create type public.attendance_mode as enum ('open_entry', 'in_app', 'external');
create type public.academic_affiliation as enum ('undergraduate', 'graduate', 'faculty', 'staff', 'other');

create table public.institutions (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> '')
);

create table public.campuses (
  id bigint generated always as identity primary key,
  institution_id bigint not null references public.institutions,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  unique (institution_id, slug),
  unique (id, institution_id)
);

create table public.institution_email_domains (
  domain text primary key check (domain ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  institution_id bigint not null references public.institutions
);
create index institution_email_domains_institution_idx on public.institution_email_domains (institution_id);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  avatar_url text,
  bio text check (char_length(bio) <= 500),
  academic_affiliation public.academic_affiliation,
  faculty text,
  career text,
  campus_id bigint,
  verified_institution_id bigint references public.institutions,
  is_university_verified boolean generated always as (verified_institution_id is not null) stored,
  created_at timestamptz not null default now(),
  foreign key (campus_id, verified_institution_id) references public.campuses (id, institution_id),
  check (campus_id is null or verified_institution_id is not null)
);
create index profiles_institution_idx on public.profiles (verified_institution_id);
create index profiles_campus_idx on public.profiles (campus_id, verified_institution_id);

create table public.platform_admins (
  user_id uuid primary key references auth.users on delete cascade
);

create table public.topics (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  parent_id bigint references public.topics,
  check (id <> parent_id)
);
create index topics_parent_idx on public.topics (parent_id);

create table public.communities (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  description text,
  kind public.community_kind not null,
  contact_email text check (contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
  links jsonb not null default '[]',
  logo_url text,
  banner_url text,
  status public.community_status not null default 'published',
  created_at timestamptz not null default now()
);

create table public.community_campuses (
  community_id bigint not null references public.communities on delete cascade,
  campus_id bigint not null references public.campuses,
  primary key (community_id, campus_id)
);
create index community_campuses_campus_idx on public.community_campuses (campus_id, community_id);

create table public.community_memberships (
  community_id bigint not null references public.communities on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  role public.membership_role not null,
  created_at timestamptz not null default now(),
  primary key (community_id, user_id)
);
create index community_memberships_user_idx on public.community_memberships (user_id, community_id);

create table public.community_follows (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  community_id bigint not null references public.communities on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, community_id)
);
create index community_follows_community_idx on public.community_follows (community_id);

create table public.community_team_invitations (
  id bigint generated always as identity primary key,
  community_id bigint not null references public.communities on delete cascade,
  invited_email text not null check (
    invited_email = lower(btrim(invited_email)) and length(invited_email) <= 254
    and invited_email ~ '^[^[:space:]@]+@[^[:space:]@]+$'
  ),
  role public.membership_role not null default 'organizer' check (role = 'organizer'),
  status public.invitation_status not null default 'pending',
  invited_by uuid default auth.uid() references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check ((status = 'pending') = (responded_at is null))
);
create unique index invitations_pending_idx on public.community_team_invitations (community_id, invited_email)
  where status = 'pending';
create index invitations_community_idx on public.community_team_invitations (community_id);
create index invitations_email_idx on public.community_team_invitations (invited_email);
create index invitations_inviter_idx on public.community_team_invitations (invited_by);

create table public.community_applications (
  id bigint generated always as identity primary key,
  applicant_id uuid not null default auth.uid() references public.profiles on delete cascade,
  community_name text not null check (btrim(community_name) <> ''),
  description text,
  kind public.community_kind not null,
  justification text,
  status public.application_status not null default 'pending',
  reviewed_by uuid references public.profiles on delete set null,
  reviewed_at timestamptz,
  created_community_id bigint references public.communities on delete set null,
  created_at timestamptz not null default now()
);
create unique index community_applications_pending_idx on public.community_applications (applicant_id)
  where status = 'pending';
create index community_applications_applicant_idx on public.community_applications (applicant_id);
create index community_applications_status_idx on public.community_applications (status);
create index community_applications_reviewer_idx on public.community_applications (reviewed_by);
create index community_applications_created_community_idx on public.community_applications (created_community_id);

create table public.community_application_campuses (
  application_id bigint not null references public.community_applications on delete cascade,
  campus_id bigint not null references public.campuses,
  primary key (application_id, campus_id)
);
create index community_application_campuses_campus_idx on public.community_application_campuses (campus_id);

create table public.community_application_topics (
  application_id bigint not null references public.community_applications on delete cascade,
  topic_id bigint not null references public.topics,
  primary key (application_id, topic_id)
);
create index community_application_topics_topic_idx on public.community_application_topics (topic_id);

create table public.events (
  id bigint generated always as identity primary key,
  community_id bigint not null references public.communities on delete cascade,
  created_by uuid default auth.uid() references public.profiles on delete set null,
  title text not null check (btrim(title) <> ''),
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  format public.event_format not null,
  location text,
  online_url text,
  status public.event_status not null default 'draft',
  visibility public.event_visibility not null default 'public',
  audience public.event_audience not null default 'public',
  cover_url text,
  campus_id bigint,
  attendance_mode public.attendance_mode not null default 'open_entry',
  external_registration_url text,
  capacity integer,
  created_at timestamptz not null default now(),
  foreign key (community_id, campus_id) references public.community_campuses,
  check (format = 'online' or campus_id is not null),
  check (ends_at is null or ends_at > starts_at),
  check (capacity is null or (capacity > 0 and attendance_mode = 'in_app')),
  check (
    (attendance_mode = 'external' and external_registration_url is not null
      and external_registration_url ~* '^https://[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?([/?#][^[:space:]]*)?$'
      and strpos(external_registration_url, chr(92)) = 0)
    or (attendance_mode <> 'external' and external_registration_url is null)
  )
);
create index events_community_idx on public.events (community_id, starts_at);
create index events_created_by_idx on public.events (created_by);
create index events_campus_idx on public.events (campus_id, starts_at);
create index events_community_campus_idx on public.events (community_id, campus_id);
create index events_discovery_idx on public.events (status, visibility, starts_at);

create table public.event_audience_institutions (
  event_id bigint not null references public.events on delete cascade,
  institution_id bigint not null references public.institutions,
  primary key (event_id, institution_id)
);
create index event_audience_institutions_institution_idx on public.event_audience_institutions (institution_id);

create table public.registrations (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  status public.registration_status not null default 'registered',
  created_at timestamptz not null default now(),
  canceled_at timestamptz,
  attended boolean not null default false,
  checked_in_at timestamptz,
  unique (event_id, user_id),
  check ((status = 'canceled') = (canceled_at is not null)),
  check (attended = (checked_in_at is not null))
);
create index registrations_user_idx on public.registrations (user_id);
create index registrations_event_status_idx on public.registrations (event_id, status);

create table public.event_interests (
  event_id bigint not null references public.events on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index event_interests_user_idx on public.event_interests (user_id, event_id);

create table public.user_topic_interests (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  topic_id bigint not null references public.topics,
  primary key (user_id, topic_id)
);
create index user_topic_interests_topic_idx on public.user_topic_interests (topic_id);

create table public.community_topics (
  community_id bigint not null references public.communities on delete cascade,
  topic_id bigint not null references public.topics,
  primary key (community_id, topic_id)
);
create index community_topics_topic_idx on public.community_topics (topic_id, community_id);

create table public.event_topics (
  event_id bigint not null references public.events on delete cascade,
  topic_id bigint not null references public.topics,
  primary key (event_id, topic_id)
);
create index event_topics_topic_idx on public.event_topics (topic_id, event_id);

-- Pilot reference data required in every environment, including production.
insert into public.institutions (slug, name) values ('unal', 'Universidad Nacional de Colombia')
on conflict (slug) do nothing;

insert into public.campuses (institution_id, slug, name)
select i.id, sample.slug, sample.name from public.institutions i cross join (values
  ('bogota', 'Bogotá'), ('medellin', 'Medellín'), ('manizales', 'Manizales'),
  ('palmira', 'Palmira'), ('amazonia', 'Amazonía'), ('caribe', 'Caribe'),
  ('orinoquia', 'Orinoquía'), ('tumaco', 'Tumaco'), ('de-la-paz', 'De La Paz')
) as sample(slug, name) where i.slug = 'unal'
on conflict (institution_id, slug) do nothing;

insert into public.institution_email_domains (institution_id, domain)
select id, 'unal.edu.co' from public.institutions where slug = 'unal'
on conflict (domain) do nothing;

insert into public.topics (slug, name) values
  ('deportes', 'Deportes'), ('tecnologia', 'Tecnología'), ('cultura', 'Cultura'), ('bienestar', 'Bienestar')
on conflict (slug) do nothing;
insert into public.topics (slug, name, parent_id)
select 'voleibol', 'Voleibol', id from public.topics where slug = 'deportes'
on conflict (slug) do nothing;
