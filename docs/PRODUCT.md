# Product Definition

## Product vision

BeKampus is a shared digital space for discovering and participating in university life. It brings communities, student groups and events together so people do not have to search across social networks, messaging groups, institutional email, and disconnected websites.

The product starts with the National University of Colombia (UNAL), Bogotá campus. Its longer-term direction is to support other universities without making multi-university administration part of the initial release.

## Problem

Information about university life is fragmented across many channels. Students and visitors may miss useful activities because:

- There is no single place to discover the university's communities and activities.
- Announcements are easily buried in email inboxes, social media feeds, or messaging groups.
- Communities and student groups have difficulty reaching people who would be interested in joining them.
- Events can have different audiences and access conditions that are not always easy to understand.

BeKampus addresses this problem by giving communities and organizers a clear place to publish information and giving users one place to discover, follow, and participate.

## Primary users

- **Student or member of the university community:** discovers communities and activities, follows communities and registers for eligible events.
- **Visitor:** explores public communities and events and registers for activities that are open to them.
- **Organizer:** represents a community or organization and manages its profile and events.
- **Platform administrator:** reviews requests to create communities and can unpublish content.

A person may have more than one role. Permissions are determined by the action and resource, not only by the account type.

## First release

Start with UNAL Bogotá. Anyone can browse published public communities and
events, search by text, filter by date and topic, and view an agenda ordered by
date. An event page explains who runs it, when and where it takes place, who can
attend, and how to confirm attendance when needed.

### Communities and publishing

Events belong to approved communities, including clubs, semilleros, informal
groups and university units. A signed-in person can request a new community even
if they are the only organizer. A BeKampus administrator reviews the request and
can unpublish a community or event if needed. Approval grants platform
permissions and carries no official university endorsement.

- **Organizer:** manages the community profile and team and can publish and
  manage events.
- **Helper:** can create, edit, publish and cancel events and handle attendance
  for the assigned community.
- **Follower:** subscribes to the community's events in a simple updates view.
  Following never adds a user to the organizing team.

### Accounts and interests

Sign-in is required to follow, confirm in BeKampus, request a community or
manage events. A confirmed UNAL email is the initial eligibility signal for
UNAL-only events. Academic affiliation (undergraduate, graduate, faculty or
other), faculty and program are optional, self-reported profile fields and do
not grant access. Users can select, skip and later edit their interests.
Event categories can already be used as discovery filters and provide a shared
vocabulary for future recommendations.

### Event access and attendance

Visibility, audience and confirmation are independent. For example, a public
event can be found without signing in even when its audience is limited to
verified UNAL users. Canceled events may retain a visible detail page with
their status, but the upcoming agenda excludes them.

| Mode                  | Visitor experience                                                  | Source of attendance records                                                         |
| --------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Open entry            | See that no confirmation is needed                                  | No registration record                                                               |
| Confirm in BeKampus   | Choose “Voy a asistir” and cancel before the event starts if needed | BeKampus, with an optional capacity and one confirmation per account                 |
| External registration | Open the organizer's HTTPS registration form                        | The organizer, who also enforces any audience restrictions and capacity in that form |

A full event displays “Cupo agotado”. In-app confirmation closes when the
event starts. Automatic promotion from a waitlist belongs in a later release
that can tell people when they receive a spot.

## Later releases

- Standalone announcements and a dedicated reporting workflow, reusable
  invitations, and event-specific hosts.
- Membership applications and events for community members only.
- Monthly calendar, saved events, personalized recommendations and waitlist
  notifications.
- Comments, messaging, paid tickets, native apps, social imports and management
  of multiple universities.

## Pilot completion

A visitor can find a public event and understand the audience and attendance
rules. A signed-in user can set interests, follow a group, see its upcoming
events and confirm or cancel attendance where supported. An organizer can
delegate event publishing to a helper, and a platform administrator can
approve a community and unpublish content. Access, capacity and visibility
rules have automated coverage, and the core screens support mobile layouts,
keyboard use and clear loading, empty and error states.
