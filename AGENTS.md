# BeKampus repository instructions

## Scope and sources

- Work in the checkout and branch specified by the maintainer. For new work, use the issue and its branch. Push or merge only when authorized.
- Read the relevant [product](docs/PRODUCT.md), [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md) and [development](docs/DEVELOPMENT.md) sections before changing behavior. Check the relevant migrations for database behavior.
- Read the relevant guide under `apps/web/node_modules/next/dist/docs/` before changing Next.js code. Use Context7 for version-specific library documentation.
- Use ADRs for consequential decisions about architecture, persisted data, access or product rules. Keep UI fixes and implementation details in the issue or PR.

## Environments

- Use hosted `bekampus-dev` for routine web development and browser QA, including when the app runs on localhost. Use the existing hosted configuration. If it is missing or points to another project, flag the problem before running data-backed QA.
- Use the disposable local Supabase stack only for database work such as migrations, RLS, seeds and concurrency checks. Running `pnpm db:reset` erases that local database.
- Get explicit authorization before changing a hosted schema, seeding or administering hosted data, or changing a deployment. Verify the target project before running the command.

## Implementation

- Use English for code and documentation, Spanish for web copy and `America/Bogota` for business time.
- Keep code with its feature. Reuse app components where behavior or markup is shared. Put reusable UI primitives in `packages/ui`.
- Use `vercel-react-best-practices` for React and Next.js, `bekampus-design` and `web-design-guidelines` for UI review, and `shadcn` for components. Run the pinned CLI with `pnpm --filter @workspace/ui exec shadcn <command> --cwd ../../apps/web`.
- Use `supabase` and `supabase-postgres-best-practices` for database work. Enforce access through RLS and explicit grants. Use public invoker RPCs over scoped functions in `private` with an empty search path. Keep service keys out of client code. Add new migrations and pgTAP allow/deny cases for access changes. Map RPC errors to web messages under `apps/web/lib`.

## UI workflow

- Make small fixes within the approved system directly. Check relevant loading, empty, error, canceled and full states, keyboard focus and responsive behavior against [DESIGN.md](docs/DESIGN.md).
- For major visual or interaction changes, inspect the existing experience and references, compare concepts, and get maintainer approval before implementing. Use `frontend-design` to critique concepts. Use Build Web Apps for concept work and rendered QA when available, as described in [design tooling](docs/DESIGN-TOOLING.md).
- Verify rendered changes in Codex's browser at relevant breakpoints. Include mobile and desktop screenshots for UI PRs. Add browser dependencies or MCP servers only when the task needs them.

## Checks

- For web changes, use Node 22 and run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.
- For database changes, verify migrations, access and seed on a fresh disposable stack. Follow the [database workflow](docs/DEVELOPMENT.md#database-workflow), including type regeneration after schema changes.
