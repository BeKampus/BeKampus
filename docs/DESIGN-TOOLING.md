# Design tooling in Codex

The design workflow lives in [AGENTS.md](../AGENTS.md), the product design record in [DESIGN.md](DESIGN.md), and the review method in the [BeKampus design skill](../.agents/skills/bekampus-design/SKILL.md).

| Level | Capability | Location and role |
| --- | --- | --- |
| Repository skill | BeKampus Design | `.agents/skills/bekampus-design/SKILL.md` defines research, concept evaluation and visual QA for campus discovery. |
| Repository skill | Frontend Design | `.agents/skills/frontend-design/` contains the upstream Anthropic instructions and license. Use it to critique typography, layout and generic visual defaults during exploration. |
| Repository skills | React, UX review, shadcn and Supabase | `.agents/skills/` and `skills-lock.json` contain the existing `vercel-react-best-practices`, `web-design-guidelines`, `shadcn`, `supabase` and `supabase-postgres-best-practices` setup. These guide framework performance, accessibility review, shared components and local database work. |
| Codex application plugin | Build Web Apps | `build-web-apps@openai-curated`. Use `frontend-app-builder` for concept-to-code work and `frontend-testing-debugging` for rendered QA. Use the repository skills for React, shadcn and Supabase. Stripe guidance is outside the design workflow. |
| Codex application plugin | Browser | Bundled `browser@openai-bundled` and the in-app browser surface. Use for visual research, localhost, captures, viewport checks and interactions. |
| Codex built-in tool | ImageGen | `image_gen` and the `imagegen` skill. Use for raster concepts and original assets with the built-in mode. |
| Connected documentation tool | Context7 | Existing `context7` connector. Use for versioned library guidance alongside the local Next.js documentation. |
| Project dependencies | Existing frontend stack | `apps/web` owns routes, product interactions and app styles. `packages/ui` owns shared primitives and shared CSS. Its package manifest and the pnpm lockfile govern the shadcn CLI. |

## Setup and provenance

- Install Build Web Apps from the desktop **Plugins** tab or run `codex plugin add build-web-apps@openai-curated` when the local official catalog lists it. Verify with `codex plugin list --marketplace openai-curated`. The plugin is distributed by OpenAI under MIT. Its local cache is managed by Codex. Open a new BeKampus chat so the plugin and repository skills can load. [Official plugin](https://chatgpt.com/plugins/build-web-apps) · [Installation guide](https://learn.chatgpt.com/docs/plugins)
- The checked-in Frontend Design skill comes from [Anthropic's Agent Skills repository](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070/skills/frontend-design) at revision `719bc4d770751e89b8937629f83a2f87bcdef070`. Its [Apache 2.0 license](../.agents/skills/frontend-design/LICENSE.txt) travels with it. The folder contains instructions and license text. To update it, review the upstream diff and license and replace the folder from a deliberately selected revision. Update the revision here. The existing skill-manager lockfile continues to cover the entries already managed by that installer. [Agent Skills specification](https://agentskills.io/specification)
- Apply the repository's pinned shadcn command even when external instructions use a different package runner. Treat sample hero layouts, palette sizes, motion and image choices from upstream design skills as suggestions. The approved direction, product needs, accessibility and evidence from the rendered app govern implementation.

## Visual verification

Use the [development guide](DEVELOPMENT.md) for startup. For a local design review use the local stack and demo content when the flow needs data. Check the environment target before opening data-backed pages. Use a browser session with public or demo content suitable for screenshots.

For a major change, capture the baseline and implementation at equivalent sizes, content and states. Start, for example, at 1440, 768 and 390 CSS pixels, then test the actual breakpoints and narrow reflow. Document route, width, data state, interactions checked and concrete findings. Reset the browser viewport override after the review. Include desktop and mobile evidence in the review handoff when appropriate.

The integrated browser is the default for interactive design QA. Reassess [Playwright Test](https://playwright.dev/docs/test-cli) when there is a concrete need for repeatable CI regressions, traces or browser-engine coverage. The [Playwright CLI](https://github.com/microsoft/playwright-cli) can support repeatable terminal-driven browser checks. The [Playwright MCP](https://github.com/microsoft/playwright-mcp) provides agent-driven browsing and overlaps with the integrated browser for this workflow. Choose a single addition if a documented gap warrants it.
