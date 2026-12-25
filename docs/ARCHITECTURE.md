# Architecture

Keep the Turborepo monorepo, Next.js web app, shared UI and Supabase. Database migrations in `supabase/migrations` establish the contract.

## Domains

- **Accounts:** Supabase Auth confirms email. A trigger synchronizes private profiles and institution. A declared Sede belongs to the verified institution.
- **Communities:** profiles, campus associations, applications, scoped teams, invitations and follows.
- **Events:** time, format, location, visibility, admission audience, topics, interest signals, reservations and manual attendance.
- **Discovery and moderation:** the same RLS policies apply to public discovery and followed communities. Platform administrators curate topics, review applications and unpublish content.

## Conceptual model

- `institutions` have `campuses` and allowlisted `institution_email_domains`. The longest matching exact or subdomain suffix wins. Auth email changes recalculate `verified_institution_id` and clear a now-invalid `campus_id`. `is_university_verified` is generated.
- `communities` connect to one or more `campuses` through `community_campuses`. Derive institutions with `select distinct campuses.institution_id` joined through that relation. Applications propose sedes and topics through two tables with foreign keys. Approval copies them, confirms the kind and creates the first `owner`.
- A community has one or more `community_memberships` after approval. `owner` means Responsable and `organizer` means Organizador. `community_team_invitations` controls team entry by confirmed email. `community_follows` is independent.
- `topics` has an optional `parent_id` and up to one level of children. `user_topic_interests`, `community_topics` and `event_topics` reuse the vocabulary.
- `events.campus_id` is the physical host Sede. `event_audience_institutions` is an allowlist for restricted reservations. `registrations` stores in-app confirmations and manual attendance. `event_interests` stores «Me interesa» without consuming capacity.

## Access and visibility

A public event can have a restricted audience. An authenticated event requires a session to view. The organizer and moderation views can also see their authorized drafts and hidden events. Upcoming queries filter status `published` and `starts_at > now()`. Campus selection is determined by the event's community campus associations. Personal Sede is just a profile preference.

Platform administrators can withdraw an event for moderation. Only they can restore publication and clear the moderation flag, as described in [ADR 002](adr/002-event-moderation.md).

Profiles, followers, topic preferences and event interest rows are private. The event team sees interest count and a registrant roster limited to full name and avatar. The attendee can share their own reservation reference with the team for manual check-in. Invitations are visible to the community Responsable and to an account with the matching confirmed email. Open entry and external forms do not create reservations in BeKampus.

## Public navigation and search

The web app owns navigation, routes and search state. Keep reusable primitives in `packages/ui`. [ADR 004](adr/004-public-search.md) describes the URL handoff, public suggestions and scope of the navbar.

## Query patterns

- **Sede:** filter `events.campus_id`. **Institution of the venue:** join `events.campus_id = campuses.id` and filter `campuses.institution_id`. If you want an online event's affiliated institution, join through its community's sedes instead. For admission, filter `event_audience_institutions`.
- **Topic:** resolve `topics.id = :topic_id OR topics.parent_id = :topic_id` and use the resulting IDs with `event_topics` or `community_topics`. Use `EXISTS` or deduplicate when several selected topics match.
- The discovery indexes cover publication and visibility by date, Sede by date, campuses by institution through their unique key, and reverse lookups on topic joins.

## Security and integrity

RLS and explicit grants protect every exposed table. Direct writes to reservations, teams, invitations and audience lists are closed to clients. Public RPC wrappers are invokers. Privileged implementations have an empty search path, live in the non-exposed `private` schema and check identity and the resource. The public seat-count RPC is intentionally readable by anonymous visitors for visible events.

A composite foreign key ties a physical event to a campus of its community. A deferred constraint keeps at least one Sede even for privileged imports. Audience updates are atomic with a deferred constraint on the required institution list. Reservations serialize on the event row and are unique per user and event. Last-owner protection covers role edits, leaving and account deletion through cascades. Transfer ownership before deleting a sole Responsable account.

## Extension points

Add comments and announcements as independent relations. A waitlist can use the same event lock and leave confirmations unchanged. Email notifications can subscribe to domain changes after commit. Private membership would be a separate community relationship. Adding an institution only requires rows in `institutions`, `campuses` and `institution_email_domains`. Multi-university communities already use the same campus relation. Recommendations can consume explicit topic preferences, interests and attendance subject to privacy and retention decisions.

## ADRs

Record durable changes to authorization, persistence and product rules in a short ADR, with context, decision and consequences. The first contract is [ADR 001](adr/001-campus-events-and-access.md).
