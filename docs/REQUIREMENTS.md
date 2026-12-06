# Requirements

Implementation tasks and user stories belong in GitHub Issues. This document defines stable, testable product requirements for the initial UNAL Bogotá release.

## Functional requirements

| ID     | Requirement                        | Acceptance condition                                                                                                                                         |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-001 | Public community discovery         | Visitors can browse published communities without signing in.                                                                                                |
| FR-002 | Public event discovery             | Visitors can browse published events visible to them without signing in.                                                                                     |
| FR-003 | Search and filtering               | Users can search communities and events and filter events by available attributes, at minimum date and category.                                             |
| FR-004 | Community profiles                 | Published communities have a public profile with a description, category, associated events, and relevant links.                                             |
| FR-005 | Community updates                  | Signed-in users can view eligible upcoming events from communities they follow.                                                                              |
| FR-006 | Following communities              | An authenticated user can follow a published community or unfollow it. Following never grants a team role.                                                   |
| FR-007 | Event details                      | Event details show title, description, date/time, location or format, organizer, status, audience, and access conditions.                                    |
| FR-008 | Authentication                     | Protected actions require a valid authenticated session.                                                                                                     |
| FR-009 | Community or organizer application | An authenticated person can request permission to represent a community or organization.                                                                     |
| FR-010 | Organizer authorization            | An approved community has an organizer who can assign helpers. Both can publish events for their own community. Only organizers manage its profile and team. |
| FR-011 | Event management                   | Authorized organizers can create, edit, publish, and cancel events they are permitted to manage.                                                             |
| FR-012 | Event registration                 | Only an eligible signed-in user can confirm through BeKampus, and only for an upcoming event with in-app attendance enabled and available capacity.          |
| FR-013 | Registration cancellation          | A user can cancel their own registration before the event starts.                                                                                            |
| FR-014 | Capacity enforcement               | When a capacity limit exists, concurrent requests cannot exceed it.                                                                                          |
| FR-015 | Access control                     | Community listings, event details, and registration actions respect their visibility and eligibility rules.                                                  |
| FR-016 | Agenda                             | Visitors can browse upcoming visible events grouped or ordered by date.                                                                                      |
| FR-017 | Moderation and reporting           | Administrators can review new community applications and unpublish content. A dedicated reporting workflow is a later release.                               |
| FR-018 | UI states                          | Relevant screens provide clear loading, empty, error, success, and cancellation states.                                                                      |
| FR-019 | Interests and profile              | Users can skip, set or edit their interests and self-reported academic profile. Only a confirmed institutional email can provide institutional verification. |
| FR-020 | Attendance modes                   | An event shows one of open entry, in-app confirmation or external registration with an HTTPS link. Only in-app events reserve capacity in BeKampus.          |

## Non-functional requirements

| ID      | Requirement               | Acceptance condition                                                                                                                                      |
| ------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-001 | Server-side authorization | Every protected operation validates identity and permission for the specific resource on the server or data layer. Hiding a UI control is not sufficient. |
| NFR-002 | Data integrity            | Database constraints or transactions prevent duplicate follows, duplicate registrations, and capacity overbooking.                                        |
| NFR-003 | Data protection           | Only necessary personal data is exposed; secrets and credentials are not committed to the repository.                                                     |
| NFR-004 | Responsive usability      | Core discovery, following, and registration flows work on mobile and desktop layouts.                                                                     |
| NFR-005 | Basic accessibility       | Forms have labels, controls support keyboard use, important states are communicated, and text has readable contrast.                                      |
| NFR-006 | Maintainability           | Code follows the existing monorepo's TypeScript, linting, and formatting conventions; business rules are not implemented only in UI components.           |
| NFR-007 | Testability               | Permissions, visibility, following, registration, and capacity rules have automated tests.                                                                |
| NFR-008 | Safe error handling       | Validation and server errors are understandable without exposing sensitive implementation details.                                                        |
| NFR-009 | Performance               | Measurable performance targets are defined before the pilot and checked against representative routes and data.                                           |

## Domain rules

- Communities and events have explicit publication states; at minimum, content can be pending, published, unpublished, or canceled where applicable.
- Only an authorized organizer may publish content for a community.
- Event visibility and registration eligibility are distinct concepts.
- A user may not have duplicate active follows for the same community or duplicate active registrations for the same event.
- Organizer verification is distinct from official University endorsement.
- A user cannot manage a community's content without explicit permission.
- Capacity cannot drop below existing confirmations. An attendance mode cannot change while confirmations are active. A cancellation or removal closes further confirmations.
- An external form controls its own attendance and eligibility. BeKampus must not count clicks or label them as confirmations.

## Decisions needed during implementation

- Choose the sign-in experience and how organizers identify the account they are
  adding to their team. Keep personal profile data private.
- Define validation and link handling for event publishing.
- Define personal data retention, moderation operations and pilot performance targets.
