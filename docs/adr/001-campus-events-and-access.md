# ADR 001 · Campus events and access

**Status:** accepted for the pilot.

## Context

The pilot is UNAL Bogotá, with future institutions and sedes. Some behavior creates data that cannot be reconstructed later, including interests and manual attendance. Concurrency and resource access must be enforced in the database.

## Decision

- Use RLS and explicit grants for direct access. Expose invoker RPCs over scoped `security definer` functions in `private`. Keep the public seat count aggregate and the roster restricted to the team.
- Use one reservation per event and user and lock the event row for capacity, reservation and withdrawal changes. Decline reservations when full. No waitlist in the pilot. Record check-in as history.
- Model following, scoped team membership by invitation and «Me interesa» as three independent relations.
- Derive institution from a confirmed registered domain. This establishes email control and never establishes Sede or enrollment. Represent institutions, sedes, domains and community campus links as rows. For restricted events, an audience allowlist holds one or more institutions.
- Share a curated, one-level topic hierarchy across communities, events and private user topic preferences.

## Consequences

Additional institutions and multi-university communities require data rather than schema changes. Event visibility, verified admission and venue remain separate. Waitlists, notification delivery and recommendations can be added over the existing records.
