<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Skills and tooling

- React and Next.js: use `vercel-react-best-practices`.
- UI, UX and accessibility: use `web-design-guidelines`.
- BeKampus design: use `bekampus-design` for visual direction, UX and rendered UI review. Use `frontend-design` as a creative critique during exploration.
- When Build Web Apps is available, use `frontend-app-builder` for concept-to-implementation work on major UI changes and `frontend-testing-debugging` for rendered QA. Follow this repository's product, approval and technical rules when applying plugin guidance. See `docs/DESIGN-TOOLING.md` for setup and tool roles.
- Components and registries: use `shadcn`. Never run `npx shadcn@latest`; use the
  pinned CLI: `pnpm --filter @workspace/ui exec shadcn <command> --cwd ../../apps/web`.
- Database, auth and RLS: use `supabase` and `supabase-postgres-best-practices`.
  Work only against the local Supabase stack.
- For library documentation, use Context7. It complements, and does not replace,
  the local Next.js docs required above.

## Sources of truth

- Read `docs/PRODUCT.md`, `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md` and the relevant migrations before changing behavior. Record durable decisions in `docs/adr/`.

## Checks

- Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck` and `pnpm build` before handing off app changes. Use Node 22 from `.nvmrc`.
- For database work, run `pnpm db:start`, then `pnpm db:reset` to verify migrations and seed. **`pnpm db:reset` erases the local database.** Run `pnpm exec supabase test db` for pgTAP and `python3 scripts/verify-local-db.py` on a fresh local stack for seed repeatability and booking concurrency.
- After schema changes, run `pnpm db:types` and format the generated file as described in `docs/DEVELOPMENT.md`.

## Database access

- Enforce permissions in the database with RLS and explicit grants. Use public invoker RPCs over scoped implementations in `private` with an empty search path. Keep service keys out of client code.
- Add a migration for schema or access changes. Keep applied migrations intact. Cover access changes with pgTAP allow and deny cases.

## Web conventions

- Use English for code, identifiers, comments and documentation. Write user-facing web copy in Spanish. Use `America/Bogota` for business time.
- When implementing RPC error handling, map the errors defined by migrations to UI messages in one place under `apps/web/lib`.
- Put shared components in `packages/ui`. Follow `docs/DESIGN.md`, including loading, empty, error, canceled and full states where applicable. Check keyboard navigation and visible focus.

## Workflow and skills

- Start from an issue, work on its branch, run checks, then prepare a PR. Include mobile and desktop screenshots for UI changes. Push or merge only with the maintainer's authorization.
- Use `supabase` and `supabase-postgres-best-practices` for database work. For UI work, use `vercel-react-best-practices` for React and Next.js, `web-design-guidelines` for interface reviews and `shadcn` for components when those skills are available.
- Add Playwright or other MCP servers only when a concrete task needs them.

## Major UI and UX work

Apply this workflow to new surfaces, significant redesigns and changes to key journeys.

1. Define the user's task, functional requirements and success criteria.
2. Inspect the existing route, components, tokens, content and rendered behavior.
3. Research relevant visual references and identify ideas that transfer to the campus context.
4. Identify the usability problems and visual opportunities, with evidence from the current experience.
5. Explore meaningfully different approaches to layout, content priority and art direction.
6. Produce visual concepts before writing implementation code for a major redesign. Use the built-in ImageGen for raster concepts where useful and annotate layout, responsive behavior, interactions and states.
7. Recommend a direction, explain its tradeoffs and identify decisions still open.
8. Obtain the maintainer's approval before implementing major identity, visual direction or interaction changes. Proceed autonomously on details within the approved scope.
9. Implement through the existing web architecture, shared primitives and semantic tokens.
10. Open the running app in Codex's browser and compare it with the approved concept or existing baseline.
11. Check desktop, tablet and mobile, plus relevant keyboard, touch, content and state variations.
12. Fix issues and repeat the review. Assess composition, color, typography, action clarity, responsiveness, accessibility, interactions, consistency and originality using `bekampus-design`.
13. Run the technical checks above and report visual evidence and any unverified cases.

For small changes within an approved system, inspect the affected component, implement directly and verify the relevant states and breakpoints. Run the applicable checks before handoff.
