# ADR 002 · Event moderation

**Accepted for the pilot.**

## Context

Community teams can update event status directly. A team member could republish an event after a platform administrator withdrew it.

## Decision

The administrator RPC `set_event_status(id, 'unpublished')` withdraws the event and sets `is_moderated`. A trigger rejects status changes by other users with `event_moderated` while the flag is set. Existing column grants limit direct client writes to the allowed fields. Teams can continue to withdraw and republish unmoderated events.

An administrator calls `set_event_status(id, 'published')` to restore a moderated event in a published community. It clears the flag in the same update. Canceled reservations remain canceled.

## Consequences

The table-level `SELECT` grant exposes `is_moderated` to `anon` on rows visible under RLS. This is acceptable because moderated events are unpublished and hidden from anonymous readers. Visible events have a false flag.

Existing events default to false. The previous status field did not record who withdrew an event, so administrators can review previously withdrawn events and apply moderation as needed.
