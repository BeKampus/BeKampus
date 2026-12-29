---
name: bekampus-design
description: Research, propose and review BeKampus interfaces and art direction. Use for product design, feed and discovery concepts, design system decisions, or evaluating rendered BeKampus UI against an approved direction.
---

# BeKampus design

Read [design status](../../../docs/DESIGN.md) for preferences, references and approvals. Read [product scope](../../../docs/PRODUCT.md) and relevant [requirements](../../../docs/REQUIREMENTS.md) for semantics and states. Follow the approval and implementation workflow in [AGENTS.md](../../../AGENTS.md).

## Frame the design around campus use

- Identify the user, the moment and the decision. Someone between classes checking what starts today needs a different scan path from someone browsing communities for later. State the primary task and describe what the user should be able to tell or do.
- Inspect the existing interface with representative Spanish content. Observe the route, navigation, shared primitives and visual tokens. Record what is working and identify the specific sources of friction.
- Study references with a question in mind. For each useful example, capture the source, surface and viewport, identify the pattern and its tradeoff, and explain how it could serve BeKampus. Consider local cultural and campus references when relevant. Create original visual expressions from those observations.

## Explore and make a recommendation

- For consequential work, compare genuinely different structures or art directions using the same sample content and tasks. Vary scan order, grouping and balance among text, imagery and controls. Include the existing interface as the baseline. Use `frontend-design` to critique whether the proposed choices could belong to any unrelated product.
- Give each concept a clear point of view rooted in student life. Use the actual content to decide whether the distinctive element is typography, imagery, composition or a useful interaction. Remove ornament that competes with discovery or repeats an existing cue.
- Show visual concepts before major redesign code. Use built-in ImageGen for raster concepts and original assets when useful. Annotate intended copy, hierarchy, layout changes, asset crops, control behavior and relevant states. Treat generated text and controls as approximations until checked against the brief.
- Recommend the direction that serves the key tasks while giving the product a recognizable character. Explain the cost in density, assets, implementation or maintenance, show where the options differ, and identify what requires approval. Resolve routine design details within the approved direction and record newly approved decisions in `docs/DESIGN.md`.

## Work through visual decisions

- **Color.** Give surfaces, text, action, selection, feedback and focus purposeful roles. Explore harmony through lightness, chroma and hue and validate pairs in context, including overlays and every interactive state. Test the meaning of a hue against campus culture, nearby imagery and action semantics. Treat color psychology as a hypothesis. Pair semantic color with another cue such as a label or icon.
- **Typography.** Give display copy, body, controls and metadata an intentional hierarchy using scale, weight, line height, width and spacing. Check Spanish accents and punctuation, longest plausible names, date strings, wrapping at narrow widths and readability at zoom. Use the number of fonts and weights the hierarchy needs and consider load cost.
- **Composition and density.** Establish reading order and alignment through proportions, grouping and spacing. Use whitespace to separate decisions and tighter spacing to connect related details. Check which content is visible early on a phone and what tablet and desktop widths make possible. Compare sparse and busy datasets, and test the transition near breakpoints.
- **Iconography and imagery.** Prefer the existing icon family, with consistent weight and accessible names for icon-only controls. Give photographs a purpose, choose aspect ratios and focal points that survive responsive cropping, and plan for low-quality or absent covers. Track usage rights for sourced assets. Distinguish generated imagery from documentary campus or event photography.
- **Interaction and motion.** Make click and touch affordances discoverable. Show selection, progress, completion and recovery when they affect the task. Use motion to clarify what moved, opened or changed. Check reduced motion, interruption and repeated use, as well as focus return and back navigation when relevant.
- **Consistency and performance.** Reuse semantic tokens and shared primitives for equivalent functions. Promote variants when they have a recurring role. Reserve media space, size images to the layout and prioritize visible essentials. Keep interaction code near the controls that need it and review font, asset and client-side costs.

## Verify the rendered result

Use the integrated browser and the workflow in [design tooling](../../../docs/DESIGN-TOOLING.md). Capture the same meaningful content and state as the concept or baseline. Compare focal point, hierarchy, proportions, type, color, crops and spacing before judging individual pixels. Explain any differences driven by usability, content or accessibility.

Test desktop, tablet and mobile with representative content. Inspect populated and sparse content, applicable states from the design guide and the primary keyboard and touch flows. Look for clipping, accidental horizontal scrolling, sticky UI covering content or focus, and misplaced feedback. Check that real controls respond and review console errors where relevant.

Use `web-design-guidelines` for the code review and apply [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) to the rendered states. Measure at least 4.5:1 for normal text and 3:1 for large text and applicable non-text UI indicators. Check visible and unobscured focus, keyboard order, announcements, 24-by-24 CSS pixel target size or a valid exception, and reflow at 320 CSS pixels where applicable. Use browser inspection and manual checks together. Record coverage and limitations.

Prioritize failures that prevent people from understanding or completing the task. Fix them and capture the affected states again. Present the resulting evidence, outstanding decisions and any untested cases.
