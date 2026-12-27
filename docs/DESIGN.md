# BeKampus design

BeKampus helps people discover events and communities in university life, starting with Universidad Nacional de Colombia, Sede Bogotá. [Product](PRODUCT.md) and [requirements](REQUIREMENTS.md) define what the experience must support. This document records how design should serve that experience and the status of visual decisions.

## Current preferences

- The maintainer likes the current navbar direction, including the notch. Treat it as the baseline when exploring the feed.
- Green is a candidate for BeKampus. Explore its role and intensity alongside other options, and reserve emphasis for elements that need it.
- The maintainer welcomes distinct ideas for the feed and recommendations grounded in campus use.

## Visual references

| Reference | What to study |
| --- | --- |
| [Airbnb](https://www.airbnb.com/) | Navigation and search entry, progressive filter disclosure, interaction feedback and presentation of results. |
| [Meetup](https://www.meetup.com/find/) | Discovery by intent, the relationship between events and groups, and information needed to decide whether to attend. |
| [SolidRoad](https://www.solidroad.com/) | How type scale, art direction and section rhythm create a consistent voice around simple actions. |
| [Luma Discover](https://luma.com/discover) | How event categories and community calendars provide different paths into discovery. |

Adapt the underlying principles to campus content. Develop BeKampus layouts, visual assets and component treatments in its own visual language.

## Principles

- Make the event title, date, Sede or online format, and organizing community easy to scan on mobile.
- Keep venue and audience separate. Explain who can attend and whether the event uses open entry, in-app confirmation or an external form.
- Give each screen a clear primary action. Keep interest, follow and reservation actions distinct.
- Write concise Spanish copy and show event times in `America/Bogota`.
- Use hierarchy and spacing to show which information belongs together. Give cards, badges, color, imagery and motion a distinct role in the task.
- Design for real community content, including long Spanish names, sparse lists and uneven cover images. Keep layout and interaction reliable under those conditions.

## Approved decisions

The documented product behavior, language, business timezone, UI states and accessibility target apply to design reviews. The navbar, current green utilities, Lato, Geist Mono, the feed's Instrument Serif and shadcn defaults are implementation baselines. Brand-specific visual choices await approval.

When the maintainer approves a visual decision, record its date, scope and evidence or issue link here. Put durable architectural or product-rule changes in [ADRs](adr/) and link them from the entry.

## Pending decisions

- Brand palette, semantic color roles and whether green should anchor the identity.
- Type families and scale, spacing, radii and surface treatments.
- Feed hierarchy, grouping, density and the relative prominence of events and communities.
- Photography and illustration direction, icon treatments and motion language.

## Exploratory proposals

The starting hypotheses for the feed are an agenda organized around when to go, a campus editorial view that highlights what's happening, and a hybrid that serves both modes. Compare them with the same content and tasks in a dedicated exploration. They are candidates for discussion.

## Required states

| State | What the UI should communicate |
| --- | --- |
| Loading | Show that the relevant region is loading and preserve its layout where practical. |
| Empty | Explain what the list contains and offer a relevant action, such as clearing filters. |
| Error | Explain what failed and offer a retry when recovery is possible. Preserve entered data. |
| Canceled | Label the event clearly and disable attendance actions on its detail page. |
| Full | Show «Cupo agotado» and disable reservations. Keep «Me interesa» available when applicable. |

## Accessibility and evaluation

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Review the rendered UI for contrast, keyboard navigation, focus visibility and obstruction, labels and announcements, touch targets, zoom and reflow. Review composition, scan order, interactions and content states across desktop, tablet and mobile.

Use the [BeKampus design skill](../.agents/skills/bekampus-design/SKILL.md) for the review method and [design tooling](DESIGN-TOOLING.md) for setup.
