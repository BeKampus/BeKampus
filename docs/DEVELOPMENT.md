# Development guide

Use Node 22, the pnpm version in `package.json` and Docker for the local Supabase stack. Install the existing dependencies with `pnpm install --frozen-lockfile`.

## Local and cloud environments

Run `pnpm db:start`, then `pnpm exec supabase status` locally. Copy the API URL and **publishable** key into the ignored `apps/web/.env.local`, using the variable names from `apps/web/.env.example`. The status command may display other credentials. Keep its output private.

| Variable                               | Local                             | Cloud                                           |
| -------------------------------------- | --------------------------------- | ----------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Local API URL from status         | URL of the intended Supabase environment        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Local publishable key from status | Publishable key for that same cloud environment |

The app needs no secret key. Preview and production use separate cloud environments. Keep the local environment file out of Git. Email confirmation is enabled locally. Use the local mail viewer to confirm test accounts. RLS and explicit grants control API access. `auto_expose_new_tables = false` also applies locally. Verify the equivalent setting separately on any cloud project.

Run `pnpm dev` for the web app. Its proxy refreshes the session without requiring a login on public routes.

### Hosted development and Vercel Preview

Use the `bekampus-dev` project in the separate **BeKampus Dev** Supabase organization for daily web development and Vercel Preview. Keep the local Docker stack for migration checks and local demo accounts. The [environment decision](adr/003-hosted-development-environment.md) describes the separation from production.

1. Use the `bekampus-dev` API URL and publishable key in `apps/web/.env.local`. Set the same two variables for **Preview** in Vercel, then start a new preview deployment to pick up the values. Leave the Production variables assigned to the production project.
2. In Supabase, enable the Data API and disable automatic grants on new tables. Verify that RLS is on and that the migrations have the intended explicit grants.
3. Use the **session pooler connection string from `bekampus-dev`** for remote database maintenance. Keep it in a private shell variable named `BEKAMPUS_DEV_DB_URL`. Use the project-specific database username and require TLS. Verify the project reference in the username and review the dry run before applying migrations.

   ```sh
   pnpm exec supabase db push --remote="$BEKAMPUS_DEV_DB_URL" --skip-vault --dry-run
   pnpm exec supabase db push --remote="$BEKAMPUS_DEV_DB_URL" --skip-vault
   pnpm exec supabase migration list --remote="$BEKAMPUS_DEV_DB_URL"
   pnpm exec supabase db query --remote="$BEKAMPUS_DEV_DB_URL" --file supabase/preview-seed.sql
   ```

4. Open the deployed Preview signed out. Check the home feed, event details and search. Drafts and sign-in-only events must be unavailable, including by direct URL. Public canceled events can open by direct URL and must be absent from the upcoming agenda. The seed creates dates relative to when each event is first inserted. Update the seeded dates in development if the agenda ages out.

The preview seed contains clearly labeled fictional events and communities. It is outside the migration chain and the automatic local seed, so applying migrations alone never loads it.

### Public production and the development domain

- `bekampus.com` (redirects to `www.bekampus.com`) uses Vercel Production from `main` and the `bekampus-web` Supabase project. Keep real data here; never run the local or preview seed against production.
- Vercel Preview uses `bekampus-dev`. Use the protected branch URL while developing an issue. `dev.bekampus.com` is reserved for the active feature branch; reassign it in Vercel when changing branches or before deleting the previous branch. Keep Vercel Authentication enabled and verify that the preview domain requires sign-in before sharing it.
- Cloudflare manages the DNS zone. Configure the `dev` CNAME using the value shown in Vercel's domain settings (DNS only), without changing the apex or `www` records.

Production schema rollouts require separate approval. Use the production session pooler connection string in a private shell variable, verify the project reference, run `supabase db push --remote="$BEKAMPUS_PROD_DB_URL" --skip-vault --dry-run`, review the pending migrations and then run the same command without `--dry-run`. Never pass `--include-seed`. Verify the remote migration history and public discovery after the rollout. The initial four repository migrations were applied to `bekampus-web` on 2026-12-26.

## Database workflow

| Command         | Effect                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `pnpm db:start` | Starts the local stack.                                                                                                  |
| `pnpm db:stop`  | Stops the local stack.                                                                                                   |
| `pnpm db:reset` | **Erases the local database** and reapplies migrations and seed. Use a disposable stack or preserve data first.          |
| `pnpm db:push`  | Applies pending migrations to the configured remote. Requires an explicit target and separate authorization.             |
| `pnpm db:types` | Generates `apps/web/lib/supabase/database.types.ts` from the running local database. |

The migrations install the UNAL catalog, its sedes, the verified email domain and
the initial topics in every environment. The local seed adds fictional
communities and events. It contains no accounts. Keep the local demo seed out of
hosted environments and use the separate preview seed only in `bekampus-dev`. After a clean local reset, run:

```sh
pnpm exec supabase test db
python3 scripts/verify-local-db.py
```

pgTAP tests in `supabase/tests/database/` roll back and run in a single session. The separate script reapplies the seed and proves that a second independent connection waits for the first reservation and receives `event_full` after the first commits. Run it only on a fresh local stack. Its PostgreSQL container can be selected with `BEKAMPUS_DB_CONTAINER`. It removes its booking fixtures.

After applying schema changes locally, regenerate and format the database types. Review and version the generated file with the migration so a fresh checkout can typecheck without Docker.

```sh
pnpm db:types
pnpm exec prettier --write apps/web/lib/supabase/database.types.ts
```

## Local demo accounts

From the repository root, run `python3 scripts/dev-users.py` after starting the seeded local stack. The script uses the project's loopback API and local Docker database. It can be run again after a reset or to restore the development password. It confirms the four accounts without sending email.

| Role | Email |
| --- | --- |
| Platform administrator | `dev-admin@example.test` |
| Owner of Colectivo Campus (demo) | `dev-owner@example.test` |
| Verified UNAL student | `bekampus-dev-student@unal.edu.co` |
| Visitor | `dev-visitor@example.test` |

All four use `bekampus-local-123`. Keep these credentials local. You can pass `--url http://127.0.0.1:54321` to check an explicit local API address against the running project. The script runs on demand, independently of the seed and CI.

## Integration contracts

- Create an event as a draft, call `set_event_audience` for its audience and publish it. For an external form, the organizer owns admission and capacity. The public aggregate for internal capacity is `event_available_slots`.
- Team entry uses `create_team_invitation` then `accept_team_invitation` or `decline_team_invitation` after the invitee confirms their email. The Responsable can revoke. Acceptance also follows the community. Leaving the team preserves the follow.
- Use `list_event_registrants` for names and avatars only. `check_in_attendee` takes the reservation reference the attendee can retrieve from their own booking. It stores manual attendance separately from the confirmation.
- Community applications store proposed sedes and topics in relational tables; the platform administrator confirms them by approving. To add another institution, add its domains and sedes in the relevant environment. Self-reported academic data and Sede do not give access.

## Quality checks

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm format` remains a local write command. The TypeScript step generates Next route types before checking. The web tests cover search URL criteria, suggestions and session proxy matching without contacting a Supabase instance. The required GitHub check also tests the Supabase database in a disposable local stack.
