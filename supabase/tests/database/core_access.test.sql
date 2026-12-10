begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(156);

insert into public.institutions (id, slug, name) overriding system value values
  (90001, 'uni-a', 'University A'), (90002, 'uni-b', 'University B');
insert into public.campuses (id, institution_id, slug, name) overriding system value values
  (90001, 90001, 'central', 'Central'), (90002, 90002, 'central', 'Central'), (90003, 90001, 'north', 'North');
insert into public.institution_email_domains (domain, institution_id) values
  ('a.example.test', 90001), ('b.example.test', 90002);
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('10000000-0000-0000-0000-000000000001', 'owner@a.example.test', now(), '{"full_name":"Owner"}'),
  ('10000000-0000-0000-0000-000000000002', 'student@b.example.test', now(), '{"full_name":"Student"}'),
  ('10000000-0000-0000-0000-000000000003', 'external@example.test', now(), '{"full_name":"Visitor"}'),
  ('10000000-0000-0000-0000-000000000004', 'sub@dept.a.example.test', now(), '{}'),
  ('10000000-0000-0000-0000-000000000005', 'similar@a.example.test.evil.com', now(), '{}'),
  ('10000000-0000-0000-0000-000000000006', 'unconfirmed@a.example.test', null, '{}'),
  ('10000000-0000-0000-0000-000000000007', 'admin@example.test', now(), '{}'),
  ('10000000-0000-0000-0000-000000000008', 'alternate@a.example.test', now(), '{}'),
  ('10000000-0000-0000-0000-000000000009', 'alleged@unal.edu.co.evil.com', now(), '{}');
insert into public.platform_admins values ('10000000-0000-0000-0000-000000000007');
insert into public.topics (id, slug, name) overriding system value values
  (90001, 'test-sports', 'Sports'), (90002, 'test-volley', 'Volley');
update public.topics set parent_id = 90001 where id = 90002;
insert into public.communities (id, slug, name, kind) overriding system value values
  (90001, 'team-a', 'Team A', 'student_group'), (90002, 'team-b', 'Team B', 'university_unit');
insert into public.community_campuses values (90001, 90001), (90001, 90002), (90002, 90002);
insert into public.community_memberships (community_id,user_id,role) values
  (90001,'10000000-0000-0000-0000-000000000001','owner'),
  (90002,'10000000-0000-0000-0000-000000000002','owner'),
  (90002,'10000000-0000-0000-0000-000000000001','organizer');
insert into public.events (id,community_id,title,starts_at,format,status,visibility,audience,attendance_mode,capacity,campus_id,external_registration_url)
overriding system value values
  (90001,90001,'Capacity',now()+interval '1 day','online','published','public','public','in_app',1,null,null),
  (90002,90001,'Open entry',now()+interval '1 day','in_person','published','authenticated','public','open_entry',null,90001,null),
  (90003,90001,'External',now()+interval '1 day','in_person','draft','public','public','external',null,90002,'https://example.org/form'),
  (90004,90001,'One institution',now()+interval '1 day','online','published','public','institution_members','in_app',null,null,null),
  (90005,90001,'Any institution',now()+interval '1 day','online','published','public','any_university','in_app',null,null,null),
  (90006,90001,'Two institutions',now()+interval '1 day','online','published','public','institution_members','in_app',null,null,null),
  (90007,90001,'Canceled',now()+interval '1 day','online','canceled','public','public','in_app',null,null,null),
  (90008,90001,'Unpublished',now()+interval '1 day','online','unpublished','public','public','in_app',null,null,null),
  (90009,90001,'Past attendance',now()-interval '1 day','online','published','public','public','in_app',null,null,null),
  (90010,90002,'Will unpublish',now()+interval '1 day','online','published','public','public','in_app',null,null,null);
insert into public.event_audience_institutions values
  (90004,90001), (90006,90001), (90006,90002);
insert into public.event_topics values (90002,90002);
insert into public.registrations (id,event_id,user_id) overriding system value values
  (90009,90009,'10000000-0000-0000-0000-000000000002');

select is((select verified_institution_id from public.profiles where id = '10000000-0000-0000-0000-000000000001'),90001::bigint,'confirmed institution domain verifies');
select ok((select is_university_verified from public.profiles where id = '10000000-0000-0000-0000-000000000001'),'verification flag is generated');
select is((select verified_institution_id from public.profiles where id = '10000000-0000-0000-0000-000000000004'),90001::bigint,'subdomain verifies');
select is((select count(*) from public.profiles where id in (
  '10000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000005',
  '10000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000009'
) and is_university_verified),0::bigint,'unregistered, similar and unconfirmed domains do not verify');
update public.profiles set campus_id=90001 where id='10000000-0000-0000-0000-000000000004';
update auth.users set email='sub@b.example.test' where id='10000000-0000-0000-0000-000000000004';
select is((select verified_institution_id from public.profiles where id='10000000-0000-0000-0000-000000000004'),90002::bigint,'changing confirmed email recalculates institution');
select is((select campus_id from public.profiles where id='10000000-0000-0000-0000-000000000004'),null::bigint,'changing institution clears campus');
update auth.users set email_confirmed_at=null where id='10000000-0000-0000-0000-000000000004';
select is((select is_university_verified from public.profiles where id='10000000-0000-0000-0000-000000000004'),false,'losing confirmation clears verification');

set constraints all immediate;
select throws_ok($$insert into public.communities (slug,name,kind) values ('no-campus','No campus','other')$$,'23514','community_requires_campus','even privileged inserts require a community campus');
select throws_ok($$insert into public.events (community_id,title,starts_at,format) values (90001,'Missing campus',now(),'in_person')$$,'23514',null,'in-person events require a campus');
select throws_ok($$insert into public.events (community_id,campus_id,title,starts_at,format) values (90001,90003,'Wrong campus',now(),'hybrid')$$,'23503',null,'event campus must belong to the community');
select throws_ok($$insert into public.events (community_id,title,starts_at,format,audience) values (90001,'Missing audience',now(),'online','institution_members')$$,'23514','invalid_event_audience_institutions','restricted audience cannot have an empty list');
select throws_ok($$insert into public.event_audience_institutions values (90001,90001)$$,'23514','invalid_event_audience_institutions','public audience cannot have institution links');
select throws_ok($$insert into public.events (community_id,title,starts_at,format,attendance_mode,external_registration_url) values (90001,'HTTP',now(),'online','external','http://example.test')$$,'23514',null,'external form must use HTTPS');
select throws_ok($$insert into public.topics (slug,name,parent_id) values ('grandchild','Grandchild',90002)$$,'23514','topic_depth_exceeded','topic hierarchy has only one level');
select throws_ok($$insert into public.institutions (slug,name) values ('Bad-slug','Bad')$$,'23514',null,'slugs have a stable format');
set constraints all deferred;

set local role anon;
select is((select count(*) from public.events where id in (90001,90002,90003,90008)),1::bigint,'anonymous only sees the published public event');
select is((select count(*) from public.events e join public.campuses c on c.id=e.campus_id where c.institution_id=90002 and e.id>=90001),0::bigint,'institution filter cannot bypass event visibility');
select throws_ok($$select * from public.profiles$$,'42501',null,'anonymous cannot read profiles');
select throws_ok($$select public.register_for_event(90001)$$,'42501',null,'anonymous cannot reserve');
select is(public.event_available_slots(90001),1::bigint,'anonymous can see available capacity for a public event');
select is(public.event_available_slots(90008),null::bigint,'hidden event capacity is private');
reset role;

set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000003';
select is((select count(*) from public.profiles),1::bigint,'authenticated user sees only their profile');
update public.profiles set bio='changed' where id='10000000-0000-0000-0000-000000000001';
select lives_ok($$update public.profiles set bio='own',academic_affiliation='staff' where id=auth.uid()$$,'user can set optional profile fields');
select is((select bio from public.profiles),'own','own profile update persisted');
select throws_ok($$update public.profiles set verified_institution_id=90001 where id=auth.uid()$$,'42501',null,'user cannot write verification institution');
select throws_ok($$update public.profiles set is_university_verified=true where id=auth.uid()$$,'428C9',null,'user cannot write derived verification');
select throws_ok($$update public.profiles set campus_id=90001 where id=auth.uid()$$,'23514','invalid_profile_campus','unverified account cannot choose a campus');
select throws_ok($$insert into public.events (community_id,title,starts_at,format,status) values (90001,'Unauthorized',now(),'online','published')$$,'42501',null,'unapproved organizer cannot publish');
select throws_ok($$select public.register_for_event(90004)$$,'P0001','not_eligible','institution-only excludes unverified accounts');
select throws_ok($$select public.register_for_event(90005)$$,'P0001','not_eligible','any university still requires verification');
select throws_ok($$select public.register_for_event(90007)$$,'P0001','event_not_available','canceled events reject bookings');
select throws_ok($$select public.register_for_event(90008)$$,'P0001','event_not_available','unpublished events reject bookings');
select throws_ok($$select public.register_for_event(90002)$$,'P0001','registration_not_available_in_app','open entry rejects bookings');
select throws_ok($$select public.register_for_event(90009)$$,'P0001','registration_closed','event in progress rejects bookings');
select throws_ok($$insert into public.event_interests (event_id) values (90003)$$,'42501',null,'an account cannot mark a hidden event');
select lives_ok($$insert into public.event_interests (event_id) values (90001),(90002)$$,'in-app and open-entry events accept interest');
select is(public.event_available_slots(90001),1::bigint,'interest never consumes capacity');
select is((public.register_for_event(90001)).status::text,'registered','a public booking works');
select throws_ok($$select public.register_for_event(90001)$$,'P0001','already_registered','duplicate reservation rejected');
select throws_ok($$update public.registrations set status='canceled' where event_id=90001$$,'42501',null,'no direct booking writes');
select lives_ok($$insert into public.user_topic_interests (topic_id) values (90002)$$,'user selects a topic');
select throws_ok($$insert into public.user_topic_interests (user_id,topic_id) values ('10000000-0000-0000-0000-000000000001',90002)$$,'42501',null,'cannot write interest of another user');
select throws_ok($$insert into public.topics (slug,name) values ('unauthorized','Unauthorized')$$,'42501',null,'ordinary account cannot create topics');
select throws_ok($$select public.create_team_invitation(90001,'unknown@example.test')$$,'P0001','forbidden','ordinary account cannot invite');
select lives_ok($$insert into public.community_follows (community_id) values (90001)$$,'user can follow a published community');
select throws_ok($$insert into public.community_follows (community_id) values (90001)$$,'23505',null,'duplicate follows rejected');
select is((select count(*) from public.community_memberships),0::bigint,'following does not grant team rights');
select lives_ok($$insert into public.community_applications (community_name,kind) values ('Cross-campus group','academic_group')$$,'user creates a community application');
select throws_ok($$insert into public.community_applications (community_name,kind) values ('Second pending','other')$$,'23505',null,'one pending application per applicant');
select throws_ok($$update public.community_applications set status='approved'$$,'42501',null,'applicants cannot approve their own request');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000002';
select is((select count(*) from public.user_topic_interests),0::bigint,'topic interests are private');
select is((select count(*) from public.registrations where event_id=90001),0::bigint,'other attendees cannot read a reservation');
select throws_ok($$select public.register_for_event(90001)$$,'P0001','event_full','server rejects booking when full');
select throws_ok($$select public.register_for_event(90004)$$,'P0001','not_eligible','other verified university excluded from institution-only');
select is((public.register_for_event(90005)).status::text,'registered','other verified university accepted by any university');
select is((public.register_for_event(90006)).status::text,'registered','second institution accepted from the same event allowlist');
select throws_ok($$select public.list_event_registrants(90001)$$,'P0001','forbidden','outside team cannot list event registrants');
select throws_ok($$select public.event_interest_count(90001)$$,'P0001','forbidden','outside team cannot read interest aggregate');
select is((select count(*) from public.event_interests),0::bigint,'event interest rows are private');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000001';
select is((select bio from public.profiles),null::text,'cross-user profile write did not persist');
select lives_ok($$update public.profiles set campus_id=90001 where id=auth.uid()$$,'profile accepts own institution campus');
select throws_ok($$update public.profiles set campus_id=90002 where id=auth.uid()$$,'23514','invalid_profile_campus','profile rejects other institution campus');
select lives_ok($$update public.profiles set campus_id=null where id=auth.uid()$$,'campus can be left blank');
select is((public.register_for_event(90004)).status::text,'registered','matching institution may reserve');
select is((public.register_for_event(90006)).status::text,'registered','first institution accepted from the same event allowlist');
select results_eq($$select * from public.list_event_registrants(90001)$$,$$values ('Visitor'::text,null::text)$$,'roster exposes only name and avatar');
select is((select count(*) from public.registrations where event_id=90001),0::bigint,'organizer cannot read other users raw registrations');
select is(public.event_interest_count(90001),1::bigint,'team gets only interest aggregate');
select is((select count(*) from public.event_interests),0::bigint,'team cannot read other interest rows');
select is((select count(*) from public.community_follows),0::bigint,'team cannot read follower rows');
select lives_ok($$update public.communities set contact_email='team@example.test' where id=90001$$,'owner can edit community profile');
select is((select contact_email from public.communities where id=90001),'team@example.test','owner edit persisted');
update public.communities set contact_email='no@example.test' where id=90002;
select is((select contact_email from public.communities where id=90002),null::text,'same user cannot edit the profile as organizer in another community');
select lives_ok($$insert into public.events (community_id,title,starts_at,format,status) values (90002,'Organizer event',now()+interval '1 day','online','published')$$,'organizer in second community can publish without online campus');
select throws_ok($$select public.create_team_invitation(90002,'unknown@example.test')$$,'P0001','forbidden','organizer cannot invite in second community');
select throws_ok($$select public.change_team_member(90002,'10000000-0000-0000-0000-000000000002',null)$$,'P0001','forbidden','organizer cannot manage team');
select throws_ok($$delete from public.community_memberships where community_id=90001$$,'42501',null,'no direct membership writes');
select throws_ok($$select public.leave_community_team(90001)$$,'P0001','last_owner_cannot_leave','last owner cannot leave');
select throws_ok($$select public.change_team_member(90001,auth.uid(),'organizer')$$,'P0001','last_owner_cannot_leave','last owner cannot be degraded');
select lives_ok($$select public.create_team_invitation(90001,' Unknown@example.test ')$$,'owner can invite a mailbox with no account');
select is((select status::text from public.community_team_invitations where invited_email='unknown@example.test'),'pending','unknown address has ordinary pending state');
select lives_ok($$select public.create_team_invitation(90001,'external@example.test')$$,'owner can invite an existing account through the same API');
select lives_ok($$select public.create_team_invitation(90001,'student@b.example.test')$$,'owner can invite another verified user');
select lives_ok($$select public.create_team_invitation(90001,'unconfirmed@a.example.test')$$,'owner can invite unconfirmed email');
do $$ begin
  perform set_config('tests.unconfirmed_invite', (
    select id::text from public.community_team_invitations where invited_email='unconfirmed@a.example.test'
  ), true);
end $$;
select lives_ok($$select public.create_team_invitation(90001,'owner@a.example.test')$$,'existing owner can receive an invite without role downgrade');
select throws_ok($$select public.create_team_invitation(90001,'EXTERNAL@example.test')$$,'P0001','invitation_unavailable','duplicate pending invite normalizes email and is rejected');
select lives_ok($$select public.create_team_invitation(90001,'alternate@a.example.test')$$,'owner can prepare an invitation for revocation');
select lives_ok($$select public.revoke_team_invitation((select id from public.community_team_invitations where invited_email='alternate@a.example.test'))$$,'owner can revoke');
select throws_ok($$update public.community_team_invitations set status='accepted'$$,'42501',null,'no direct invitation status changes');
select throws_ok($$update public.events set starts_at=starts_at+interval '1 hour' where id=90001$$,'P0001','event_has_confirmations','schedule cannot move while bookings exist');
select throws_ok($$select public.set_event_audience(90001,'any_university')$$,'P0001','event_has_confirmations','audience cannot change with bookings');
select throws_ok($$update public.events set attendance_mode='open_entry',capacity=null where id=90001$$,'P0001','event_has_confirmations','mode cannot change while bookings exist');
select throws_ok($$select public.set_event_audience(90003,'institution_members')$$,'23514','invalid_event_audience_institutions','RPC enforces nonempty institution allowlist');
select throws_ok($$select public.set_event_audience(90003,'public',array[90001::bigint])$$,'23514','invalid_event_audience_institutions','RPC forbids institution list for public audience');
select lives_ok($$select public.set_event_audience(90003,'institution_members',array[90001,90002]::bigint[])$$,'organizer can atomically assign multiple institutions');
select lives_ok($$select public.set_event_audience(90003,'public')$$,'organizer can restore public audience before bookings');
select lives_ok($$update public.events set status='published' where id=90003$$,'owner publishes external event');
select lives_ok($$select public.check_in_attendee(90009,true)$$,'event team performs manual check-in after start');
select lives_ok($$update public.events set status='canceled' where id=90009$$,'event team can cancel event after check-in');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000006';
select is((select count(*) from public.community_team_invitations),0::bigint,'unconfirmed address cannot list invitations');
select throws_ok($$select public.accept_team_invitation(current_setting('tests.unconfirmed_invite')::bigint)$$,'P0001','invitation_unavailable','unconfirmed address cannot accept');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000002';
select is((select count(*) from public.community_team_invitations where community_id=90001),1::bigint,'only invitation for own confirmed email is visible');
select lives_ok($$select public.decline_team_invitation((select id from public.community_team_invitations where community_id=90001))$$,'invitee can decline');
select is((select count(*) from public.community_memberships where community_id=90001),0::bigint,'declining creates no membership');
select ok((select attended and checked_in_at is not null from public.registrations where id=90009),'withdrawal preserves already checked-in attendance history');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000008';
select throws_ok($$select public.accept_team_invitation((select id from public.community_team_invitations where community_id=90001))$$,'P0001','invitation_unavailable','revoked invitation cannot be accepted');
select is((select count(*) from public.community_memberships),0::bigint,'revocation creates no membership');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000001';
select lives_ok($$select public.accept_team_invitation((select id from public.community_team_invitations where invited_email='owner@a.example.test'))$$,'acceptance creates a new follow when none existed');
select is((select count(*) from public.community_follows where community_id=90001),1::bigint,'new follow was recorded');
select is((select role::text from public.community_memberships where community_id=90001 and user_id=auth.uid()),'owner','accepting does not downgrade a current owner');
select lives_ok($$insert into public.event_topics (event_id,topic_id) values (90001,90001)$$,'team can assign a topic to its event');
delete from public.event_topics where event_id=90001 and topic_id=90001;

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000003';
select lives_ok($$select public.accept_team_invitation((select id from public.community_team_invitations where community_id=90001))$$,'verified email may accept even when already following');
select results_eq($$select role::text from public.community_memberships where community_id=90001$$,$$values ('organizer'::text)$$,'accepted invitation adds organizer role');
select is((select count(*) from public.community_follows),1::bigint,'existing follow preserved without duplicates');
select lives_ok($$insert into public.event_interests (event_id) values (90003)$$,'external event accepts interest');
select throws_ok($$select public.register_for_event(90003)$$,'P0001','registration_not_available_in_app','external form does not create local reservations');
select lives_ok($$insert into public.event_topics (event_id,topic_id) values (90003,90002)$$,'organizer assigns existing topic to own community event');
set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000001';
select lives_ok($$select public.change_team_member(90001,'10000000-0000-0000-0000-000000000003','owner')$$,'owner can promote an accepted organizer');
select lives_ok($$select public.change_team_member(90001,'10000000-0000-0000-0000-000000000003','organizer')$$,'owner can degrade a teammate while an owner remains');
set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000003';
select lives_ok($$select public.leave_community_team(90001)$$,'organizer can leave');
select is((select count(*) from public.community_follows),1::bigint,'leaving team preserves follow');
select is((public.cancel_registration(90001)).status::text,'canceled','attendee can cancel before event');
select is(public.event_available_slots(90001),1::bigint,'canceling releases spot');
select is((public.register_for_event(90010)).status::text,'registered','before moderation user can book');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000007';
select lives_ok($$insert into public.topics (slug,name) values ('admin-topic','Admin topic')$$,'platform admin can curate topics');
select lives_ok($$update public.topics set name='Renamed topic' where slug='admin-topic'$$,'platform admin can edit topics');
select throws_ok($$select public.set_community_status(99999,'unpublished')$$,'P0001','community_not_found','moderation reports missing community');
select lives_ok($$select public.set_event_status(90010,'unpublished')$$,'admin can unpublish an event');
select ok((select is_moderated from public.events where id=90010),'admin withdrawal marks the event as moderated');

set local role anon;
select is((select is_moderated from public.events where id=90010),null::boolean,'anonymous readers cannot see the moderated event');
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000001';
select throws_ok($$update public.events set status='published' where id=90010$$,'P0001','event_moderated','organizer cannot republish a moderated event');
select throws_ok($$update public.events set is_moderated=false where id=90010$$,'42501',null,'organizer cannot clear moderation directly');
select throws_ok($$insert into public.events (community_id,title,starts_at,format,is_moderated)
  values (90002,'Forged mark',now(),'online',true)$$,'42501',null,'organizer cannot insert a moderation mark');
select throws_ok($$select public.set_event_status(90010,'published')$$,'P0001','forbidden','organizer cannot restore a moderated event through the admin RPC');
select results_eq($$update public.events set status='unpublished' where title='Organizer event' returning status::text$$,
  $$values ('unpublished'::text)$$,'organizer can withdraw an unmoderated event');
select results_eq($$update public.events set status='published' where title='Organizer event' returning status::text$$,
  $$values ('published'::text)$$,'organizer can republish an unmoderated event');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000007';
select lives_ok($$select public.set_event_status(90010,'published')$$,'admin can republish a moderated event');
select is((select status::text from public.events where id=90010),'published','admin restores the publication status');
select is((select is_moderated from public.events where id=90010),false,'admin republication lifts moderation');
select throws_ok($$select public.set_event_status(90003,'published')$$,'P0001','event_not_publishable','admin restoration requires a moderated event');
set local role anon;
select is((select is_moderated from public.events where id=90010),false,'anonymous readers see a false flag after republication');
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000001';
select results_eq($$update public.events set status='unpublished' where id=90010 returning status::text$$,
  $$values ('unpublished'::text)$$,'organizer can change status again after moderation is lifted');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000007';
select throws_ok($$select public.approve_community_application((select id from public.community_applications where community_name='Cross-campus group'),'bad slug')$$,'P0001','invalid_slug','approval validates slug');
select throws_ok($$select public.approve_community_application((select id from public.community_applications where community_name='Cross-campus group'),'valid')$$,'P0001','community_requires_campus','approval needs at least one campus');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000003';
select is((select status::text from public.registrations where event_id=90010),'canceled','unpublishing cancels unfulfilled bookings');
select lives_ok($$insert into public.community_application_campuses select id,90001 from public.community_applications
  where community_name='Cross-campus group' union all select id,90002 from public.community_applications
  where community_name='Cross-campus group'$$,'applicant proposes campuses in two institutions');
select lives_ok($$insert into public.community_application_topics select id,90002 from public.community_applications where community_name='Cross-campus group'$$,'applicant proposes a curated topic');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000007';
select throws_ok($$select public.approve_community_application((select id from public.community_applications where community_name='Cross-campus group'),'team-a')$$,'P0001','slug_taken','approval rejects taken slug');
select lives_ok($$select public.approve_community_application((select id from public.community_applications where community_name='Cross-campus group'),'cross-campus','university_unit')$$,'admin confirms kind, campuses and proposed topics');
select is((select count(distinct ca.institution_id) from public.community_campuses cc join public.campuses ca on ca.id=cc.campus_id join public.communities c on c.id=cc.community_id where c.slug='cross-campus'),2::bigint,'multiuniversity community derives both institutions from campuses');
select is((select kind::text from public.communities where slug='cross-campus'),'university_unit','approved kind is recorded');
select is((select count(*) from public.community_topics ct join public.communities c on c.id=ct.community_id where c.slug='cross-campus'),1::bigint,'approved proposed topic is copied');

set local request.jwt.claim.sub='10000000-0000-0000-0000-000000000003';
select is((select cm.role::text from public.community_memberships cm join public.communities c on c.id=cm.community_id where c.slug='cross-campus'),'owner','applicant becomes owner');
delete from public.community_application_topics;
select is((select count(*) from public.community_application_topics),1::bigint,'approved topic proposals are no longer editable');
select results_eq($$select e.id from public.events e join public.campuses c on c.id=e.campus_id
  where e.id in (90002,90003) and c.institution_id=90002 and c.id=90002$$,$$values (90003::bigint)$$,
  'filter by institution and physical campus uses the location');
select results_eq($$select distinct et.event_id from public.event_topics et join public.topics t on t.id=et.topic_id
  where t.id=90001 or t.parent_id=90001 order by et.event_id$$,$$values (90002::bigint),(90003::bigint)$$,
  'filter by parent topic includes child matches');

reset role;
set constraints all immediate;
select * from finish();
rollback;
