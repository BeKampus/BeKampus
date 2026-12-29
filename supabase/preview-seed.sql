-- Run manually against the isolated BeKampus Dev project only.
do $preview_seed$
declare
  fixture record;
  bogota_id bigint;
  group_id bigint;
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

select ca.id into strict bogota_id
from public.campuses ca
join public.institutions i on i.id = ca.institution_id
where i.slug = 'unal' and ca.slug = 'bogota';

-- Give each discovery row enough cards to exercise horizontal scrolling.
for fixture in
  select *, row_number() over (order by slug)::int as slot
  from (values
    ('acordes', 'Acordes del Campus', 'student_group', 'cultura', 'guitar', 'Guitarra para principiantes', 'Aula de Música'),
    ('cancha', 'Cancha Abierta', 'student_group', 'deportes', 'volleyball', 'Encuentro mixto de voleibol', 'Centro Deportivo'),
    ('circuito', 'Circuito Estudiantil', 'student_group', 'tecnologia', 'coding', 'Programación en parejas', 'Aula de Tecnología'),
    ('creativa', 'Estación Creativa', 'student_group', 'cultura', 'mural', 'Mural colectivo', 'Plaza Central'),
    ('despeje', 'Despeje entre Clases', 'student_group', 'bienestar', 'yoga', 'Pausa de movilidad', 'Zona Verde'),
    ('enfoque', 'Enfoque Fotográfico', 'student_group', 'cultura', 'photography', 'Recorrido fotográfico por el campus', 'Biblioteca Central'),
    ('frecuencia', 'Frecuencia Universitaria', 'student_group', 'cultura', 'band', 'Ensayo abierto de bandas', 'Aula de Música'),
    ('vuelta', 'La Vuelta al Campus', 'student_group', 'deportes', 'friends', 'Caminata en grupo', 'Plaza Central'),
    ('algoritmos', 'Semillero Algoritmos', 'academic_group', 'tecnologia', 'coding', 'Laboratorio de datos abiertos', 'Aula de Tecnología'),
    ('arcilla', 'Semillero Arcilla', 'academic_group', 'cultura', 'pottery', 'Exploración de esmaltes', 'Taller de Artes'),
    ('cielo', 'Semillero Cielo Abierto', 'academic_group', 'tecnologia', 'astronomy', 'Introducción a la observación astronómica', 'Aula de Ciencias'),
    ('cuerpo', 'Semillero Cuerpo y Movimiento', 'academic_group', 'bienestar', 'yoga', 'Laboratorio de movimiento consciente', 'Centro Deportivo'),
    ('forma', 'Semillero Forma y Espacio', 'academic_group', 'cultura', 'mural', 'Conversatorio de diseño urbano', 'Taller de Artes'),
    ('luz', 'Semillero Luz y Memoria', 'academic_group', 'cultura', 'photography', 'Organización de un archivo fotográfico', 'Biblioteca Central'),
    ('robotica', 'Semillero Robótica Cotidiana', 'academic_group', 'tecnologia', 'robotics', 'Prototipos con sensores', 'Aula de Tecnología'),
    ('voces', 'Semillero Voces del Campus', 'academic_group', 'bienestar', 'friends', 'Encuentro sobre convivencia universitaria', 'Biblioteca Central'),
    ('actividad', 'Aula de Actividad Física', 'university_unit', 'deportes', 'volleyball', 'Entrenamiento de pases y recepción', 'Centro Deportivo'),
    ('artes', 'Aula de Artes y Oficios', 'university_unit', 'cultura', 'pottery', 'Introducción a la cerámica', 'Taller de Artes'),
    ('bienestar', 'Aula de Bienestar', 'university_unit', 'bienestar', 'yoga', 'Respiración y manejo del estrés', 'Zona Verde'),
    ('escena', 'Aula de Escena Abierta', 'university_unit', 'cultura', 'concert', 'Muestra musical a mediodía', 'Plaza Central'),
    ('ideas', 'Aula de Ideas Digitales', 'university_unit', 'tecnologia', 'coding', 'Taller de visualización de datos', 'Aula de Tecnología'),
    ('miradas', 'Aula de Miradas Compartidas', 'university_unit', 'cultura', 'photography', 'Lectura de imágenes del campus', 'Biblioteca Central'),
    ('prototipos', 'Aula de Prototipos', 'university_unit', 'tecnologia', 'robotics', 'Demostración de automatización', 'Aula de Tecnología'),
    ('redes', 'Aula de Redes de Apoyo', 'university_unit', 'bienestar', 'friends', 'Círculo de apoyo entre estudiantes', 'Biblioteca Central')
  ) as sample(slug, name, kind, topic, image, activity, location)
loop
  insert into public.communities (slug, name, kind, description, banner_url)
  values (
    'preview-feed-' || fixture.slug, fixture.name || ' (prueba)',
    fixture.kind::public.community_kind,
    'Comunidad ficticia para revisar el entorno de desarrollo.',
    '/examples/' || fixture.image || '.webp'
  )
  on conflict (slug) do nothing;

  select id into strict group_id
  from public.communities
  where slug = 'preview-feed-' || fixture.slug;

  insert into public.community_campuses (community_id, campus_id)
  values (group_id, bogota_id)
  on conflict do nothing;

  insert into public.community_topics (community_id, topic_id)
  select group_id, id from public.topics where slug = fixture.topic
  on conflict do nothing;

  with activities(title, days, reserves) as (
    values
      (fixture.activity || ' (prueba)', 1, false),
      (fixture.activity || ' · práctica guiada (prueba)', 2 + fixture.slot % 5, true),
      (fixture.activity || ' · segunda sesión (prueba)', 7 + fixture.slot % 7, false)
  ), inserted as (
    insert into public.events (community_id, campus_id, title, description, starts_at,
      format, location, status, visibility, attendance_mode, capacity, cover_url)
    select group_id, bogota_id, a.title, 'Evento ficticio para revisar el entorno de desarrollo.',
      ((now() at time zone 'America/Bogota')::date + a.days + time '09:00'
        + make_interval(mins => fixture.slot * 37 % 600)) at time zone 'America/Bogota',
      'in_person', fixture.location, 'published', 'public',
      (case when a.reserves then 'in_app' else 'open_entry' end)::public.attendance_mode,
      case when a.reserves then 20 end, '/examples/' || fixture.image || '.webp'
    from activities a
    where not exists (
      select 1 from public.events e where e.community_id = group_id and e.title = a.title
    )
    returning id
  )
  insert into public.event_topics (event_id, topic_id)
  select inserted.id, t.id
  from inserted cross join public.topics t where t.slug = fixture.topic
  on conflict do nothing;
end loop;

end;
$preview_seed$;
