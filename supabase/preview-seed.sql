-- Run manually against the isolated BeKampus Dev project only.
do $preview_seed$
begin
perform pg_advisory_xact_lock(2241207);

insert into public.communities (slug, name, kind, description) values
  ('preview-colectivo-creativo', 'Colectivo Creativo (prueba)', 'student_group', 'Comunidad ficticia para revisar el entorno de desarrollo.'),
  ('preview-club-tecnologia', 'Club de Tecnología (prueba)', 'academic_group', 'Comunidad ficticia para revisar el entorno de desarrollo.'),
  ('preview-campus-activo', 'Campus Activo (prueba)', 'other', 'Comunidad ficticia para revisar el entorno de desarrollo.')
on conflict (slug) do nothing;

insert into public.community_campuses (community_id, campus_id)
select c.id, ca.id
from public.communities c
cross join public.campuses ca
join public.institutions i on i.id = ca.institution_id and i.slug = 'unal'
where c.slug in ('preview-colectivo-creativo', 'preview-club-tecnologia', 'preview-campus-activo')
  and ca.slug = 'bogota'
on conflict do nothing;

with sample(community_slug, topic_slug) as (
  values
    ('preview-colectivo-creativo', 'cultura'),
    ('preview-club-tecnologia', 'tecnologia'),
    ('preview-campus-activo', 'deportes')
)
insert into public.community_topics (community_id, topic_id)
select c.id, t.id
from sample s
join public.communities c on c.slug = s.community_slug
join public.topics t on t.slug = s.topic_slug
on conflict do nothing;

with sample(community_slug, title, days, location, status, visibility, attendance_mode, capacity) as (
  values
    ('preview-colectivo-creativo', 'Laboratorio de fotografía (prueba)', 3, 'Biblioteca Central', 'published', 'public', 'in_app', 20),
    ('preview-colectivo-creativo', 'Festival de bandas (prueba)', 4, 'Plaza Central', 'published', 'public', 'open_entry', null),
    ('preview-colectivo-creativo', 'Taller de cerámica (prueba)', 11, 'Taller de Artes', 'published', 'public', 'in_app', 10),
    ('preview-club-tecnologia', 'Taller de programación (prueba)', 6, 'Aula de Tecnología', 'published', 'public', 'in_app', 12),
    ('preview-campus-activo', 'Voleibol abierto (prueba)', 8, 'Centro Deportivo', 'published', 'public', 'open_entry', null),
    ('preview-colectivo-creativo', 'Lectura cancelada (prueba)', 9, 'Biblioteca Central', 'canceled', 'public', 'open_entry', null),
    ('preview-club-tecnologia', 'Robótica en borrador (prueba)', 10, 'Aula de Tecnología', 'draft', 'public', 'open_entry', null),
    ('preview-campus-activo', 'Entrenamiento con cuenta (prueba)', 12, 'Centro Deportivo', 'published', 'authenticated', 'open_entry', null)
)
insert into public.events (community_id, campus_id, title, description, starts_at, format, location,
  status, visibility, attendance_mode, capacity)
select c.id, ca.id, s.title, 'Evento ficticio para revisar el entorno de desarrollo.',
  ((now() at time zone 'America/Bogota')::date + s.days + time '15:00') at time zone 'America/Bogota',
  'in_person', s.location, s.status::public.event_status, s.visibility::public.event_visibility,
  s.attendance_mode::public.attendance_mode, s.capacity
from sample s
join public.communities c on c.slug = s.community_slug
join public.institutions i on i.slug = 'unal'
join public.campuses ca on ca.institution_id = i.id and ca.slug = 'bogota'
where not exists (
  select 1 from public.events e where e.community_id = c.id and e.title = s.title
);

insert into public.event_topics (event_id, topic_id)
select e.id, ct.topic_id
from public.events e
join public.communities c on c.id = e.community_id
join public.community_topics ct on ct.community_id = c.id
where c.slug in ('preview-colectivo-creativo', 'preview-club-tecnologia', 'preview-campus-activo')
  and e.title like '% (prueba)'
on conflict do nothing;

update public.communities c set banner_url = '/examples/' || sample.image || '.webp'
from (values
  ('preview-colectivo-creativo','mural'), ('preview-club-tecnologia','robotics'),
  ('preview-campus-activo','friends')
) as sample(slug, image)
where c.slug = sample.slug and (c.banner_url is null or c.banner_url = '/feed/' || sample.image || '.webp');

update public.events e set cover_url = '/examples/' || sample.image || '.webp'
from public.communities c join (values
  ('preview-colectivo-creativo','Laboratorio de fotografía (prueba)','photography'),
  ('preview-colectivo-creativo','Festival de bandas (prueba)','concert'),
  ('preview-colectivo-creativo','Taller de cerámica (prueba)','pottery'),
  ('preview-club-tecnologia','Taller de programación (prueba)','coding'),
  ('preview-campus-activo','Voleibol abierto (prueba)','volleyball')
) as sample(slug, title, image) on c.slug = sample.slug
where e.community_id = c.id and e.title = sample.title and (e.cover_url is null or e.cover_url = '/feed/' || sample.image || '.webp');

end;
$preview_seed$;
