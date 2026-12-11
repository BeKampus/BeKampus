# Design draft

Use Meetup as a reference for discovering events and exploring filters. Review Airbnb and SolidRoad for visual hierarchy and how they lead readers toward a primary action. Develop BeKampus layouts and assets for the campus context.

## Principles

- Make the event title, date, Sede or online format, and organizing community easy to scan on mobile.
- Separate the audience from the venue. Explain who can attend and whether attendance uses open entry, in-app confirmation, or an external form.
- Give each screen a clear primary action. Keep interest, follow and reservation actions distinct.
- Use concise Spanish copy and show event times in `America/Bogota`.

## Required states

| State | What the UI should communicate |
| --- | --- |
| Loading | Show that the relevant region is loading and preserve its layout where practical. |
| Empty | Explain what the list contains and offer a relevant action, such as clearing filters. |
| Error | Explain what failed and offer a retry when recovery is possible. Preserve entered data. |
| Canceled | Label the event clearly and disable attendance actions on its detail page. |
| Full | Show «Cupo agotado» and disable reservations. Keep «Me interesa» available when applicable. |

## Accessibility

Use semantic headings, controls and form labels. Check keyboard navigation, visible focus, contrast, zoom and narrow layouts. Convey status with text and announce dynamic feedback when appropriate.

## Pending decisions

- Brand color
- Typography
- Border radius
- Information density

Decide these in the first UI issue while reviewing the running app at mobile and desktop widths.
