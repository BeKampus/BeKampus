# Hosted development environment

## Context

BeKampus needs a shared Next.js preview that reads the same Supabase schema as production and can be populated by the team with fictional data.

## Decision

Use `bekampus-dev` in the separate BeKampus Dev organization for daily web development and Vercel Preview. Use the repository migrations as the schema history and apply them to an explicitly selected project. Seed hosted development with `supabase/preview-seed.sql` as a separate step. Use the disposable local stack for database verification and the local demo accounts.

## Consequences

Preview traffic and data use the development organization. A production deployment has its own keys and data and receives the same schema through a separately approved rollout. Developers can check public discovery in Preview with the publishable key and the same RLS policies used by the application.
