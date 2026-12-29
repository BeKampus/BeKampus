-- Fictitious development fixtures. No accounts or credentials.
begin;
select pg_advisory_xact_lock(2241206);

insert into public.communities (slug, name, kind, description) values
  ('demo-colectivo-campus', 'Colectivo Campus (demo)', 'student_group', 'Grupo estudiantil ficticio.'),
  ('demo-ensamble', 'Ensamble Universitario (demo)', 'student_group', 'Música en vivo y ensayos abiertos.'),
  ('demo-ciencia', 'Club de Ciencias (demo)', 'academic_group', 'Divulgación científica y observación del cielo.'),
  ('demo-bienestar-campus', 'Bienestar Campus (demo)', 'university_unit', 'Unidad universitaria ficticia.')
on conflict (slug) do nothing;

insert into public.community_campuses (community_id, campus_id)
select c.id, ca.id from public.communities c cross join public.campuses ca
join public.institutions i on i.id = ca.institution_id and i.slug = 'unal'
where (c.slug = 'demo-colectivo-campus' and ca.slug in ('bogota','medellin'))
   or (c.slug in ('demo-bienestar-campus','demo-ensamble','demo-ciencia') and ca.slug = 'bogota')
on conflict do nothing;

insert into public.community_topics (community_id, topic_id)
select c.id, t.id from public.communities c cross join public.topics t
where (c.slug = 'demo-colectivo-campus' and t.slug in ('cultura','tecnologia'))
   or (c.slug = 'demo-ensamble' and t.slug = 'cultura')
   or (c.slug = 'demo-ciencia' and t.slug = 'tecnologia')
   or (c.slug = 'demo-bienestar-campus' and t.slug in ('bienestar','voleibol'))
on conflict do nothing;

update public.communities c set banner_url = '/examples/' || sample.image || '.webp'
from (values
  ('demo-colectivo-campus','mural'), ('demo-bienestar-campus','friends'),
  ('demo-ensamble','band'), ('demo-ciencia','robotics')
) as sample(slug, image)
where c.slug = sample.slug and (c.banner_url is null or c.banner_url = '/feed/' || sample.image || '.webp');

with samples(community_slug, campus_slug, title, days, status, visibility, audience, mode, url, capacity, venue, start_time) as (
  values
    ('demo-colectivo-campus','bogota','Laboratorio de fotografía',3,'published','public','public','in_app',null,20,'Biblioteca Central',time '14:00'),
    ('demo-colectivo-campus','medellin','Taller de software libre',8,'published','authenticated','institution_members','in_app',null,12,'Aula de informática',time '16:00'),
    ('demo-bienestar-campus','bogota','Pausa activa en el campus',10,'published','public','public','external','https://example.org/registro',null,'Plaza Central',time '9:00'),
    ('demo-colectivo-campus','bogota','Lectura colectiva',12,'canceled','public','public','in_app',null,15,'Biblioteca Central',time '14:00'),
    ('demo-colectivo-campus','bogota','Encuentro de robótica',15,'draft','public','any_university','in_app',null,10,'Laboratorio de robótica',time '11:00'),
    ('demo-bienestar-campus','bogota','Voleibol abierto',5,'published','public','public','open_entry',null,null,'Centro Deportivo',time '10:00'),
    ('demo-bienestar-campus','bogota','Caminata del campus',-7,'published','public','public','open_entry',null,null,'Plaza Central',time '9:00'),
    ('demo-colectivo-campus','bogota','Introducción a programación',6,'published','public','any_university','in_app',null,null,'Aula de informática',time '16:00'),
    ('demo-ensamble','bogota','Festival de bandas al atardecer',4,'published','public','public','open_entry',null,null,'Plaza Central',time '17:00'),
    ('demo-colectivo-campus','bogota','Taller de cerámica',9,'published','public','public','in_app',null,12,'Taller de Artes',time '11:00'),
    ('demo-ensamble','bogota','Guitarra para principiantes',13,'published','public','public','open_entry',null,null,'Conservatorio',time '15:00'),
    ('demo-ciencia','bogota','Noche de estrellas',15,'published','public','public','open_entry',null,null,'Observatorio',time '19:00'),
    ('demo-ciencia',null,'Conversatorio sobre ciencia ciudadana',17,'published','public','public','open_entry',null,null,null,time '18:00'),
    ('demo-ciencia','bogota','Charla retirada',1,'unpublished','public','public','open_entry',null,null,'Auditorio',time '12:00')
)
insert into public.events (community_id, campus_id, title, starts_at, format, location,
  status, visibility, audience, attendance_mode, external_registration_url, capacity)
select c.id, ca.id, s.title,
  ((now() at time zone 'America/Bogota')::date + s.days + s.start_time) at time zone 'America/Bogota',
  case when s.campus_slug is null then 'online' else 'in_person' end::public.event_format,
  s.venue, s.status::public.event_status, s.visibility::public.event_visibility,
  s.audience::public.event_audience, s.mode::public.attendance_mode, s.url, s.capacity
from samples s join public.communities c on c.slug = s.community_slug
join public.institutions i on i.slug = 'unal'
left join public.campuses ca on ca.institution_id = i.id and ca.slug = s.campus_slug
where (s.campus_slug is null or ca.id is not null)
  and not exists (select 1 from public.events where community_id = c.id and title = s.title);

insert into public.event_audience_institutions (event_id, institution_id)
select e.id, i.id from public.events e join public.communities c on c.id = e.community_id
cross join public.institutions i
where c.slug = 'demo-colectivo-campus' and e.title = 'Taller de software libre'
  and e.audience = 'institution_members' and i.slug = 'unal'
  and not exists (
    select 1 from public.event_audience_institutions where event_id = e.id and institution_id = i.id
  )
on conflict do nothing;

insert into public.event_topics (event_id, topic_id)
select e.id, t.id from public.events e join public.communities c on c.id = e.community_id
join (values
  ('demo-colectivo-campus','Taller de cerámica','cultura'),
  ('demo-ensamble','Festival de bandas al atardecer','cultura'),
  ('demo-ensamble','Guitarra para principiantes','cultura'),
  ('demo-ciencia','Noche de estrellas','tecnologia'),
  ('demo-ciencia','Conversatorio sobre ciencia ciudadana','tecnologia'),
  ('demo-ciencia','Charla retirada','tecnologia'),
  ('demo-colectivo-campus','Laboratorio de fotografía','cultura'),
  ('demo-colectivo-campus','Taller de software libre','tecnologia'),
  ('demo-colectivo-campus','Encuentro de robótica','tecnologia'),
  ('demo-colectivo-campus','Introducción a programación','tecnologia'),
  ('demo-colectivo-campus','Lectura colectiva','cultura'),
  ('demo-bienestar-campus','Pausa activa en el campus','bienestar'),
  ('demo-bienestar-campus','Caminata del campus','bienestar'),
  ('demo-bienestar-campus','Voleibol abierto','voleibol')
) as sample(community_slug, title, topic_slug) on sample.community_slug = c.slug and sample.title = e.title
join public.topics t on t.slug = sample.topic_slug
on conflict do nothing;

-- Backfill missing covers and move legacy fixture paths. The online talk has no image.
update public.events e set cover_url = '/examples/' || sample.image || '.webp'
from public.communities c join (values
  ('demo-colectivo-campus','Laboratorio de fotografía','photography'),
  ('demo-colectivo-campus','Introducción a programación','coding'),
  ('demo-colectivo-campus','Taller de cerámica','pottery'),
  ('demo-bienestar-campus','Voleibol abierto','volleyball'),
  ('demo-bienestar-campus','Pausa activa en el campus','yoga'),
  ('demo-ensamble','Festival de bandas al atardecer','concert'),
  ('demo-ensamble','Guitarra para principiantes','guitar'),
  ('demo-ciencia','Noche de estrellas','astronomy')
) as sample(slug, title, image) on c.slug = sample.slug
where e.community_id = c.id and e.title = sample.title and (e.cover_url is null or e.cover_url = '/feed/' || sample.image || '.webp');

commit;
