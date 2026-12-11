# BeKampus

BeKampus is a web platform for discovering and participating in university life, starting with the National University of Colombia (UNAL), Bogotá campus.

Anyone can discover public events and communities. Signed-in users can follow
groups, choose interests and confirm attendance where supported. Approved
communities publish events through organizers and their helpers. Events may use
in-app confirmation, an external form or open entry, independent of the
audience restrictions.

The initial release is intentionally focused on UNAL Bogotá. Support for other universities is a future direction, not part of the initial MVP.

## Project status

The local Supabase stack includes the pilot schema, row-level security, explicit grants, demo data and pgTAP access tests. CI checks formatting, lint, types and the web build, then verifies migrations, database access and reservation concurrency. The web app has a Next.js shell and shared UI. Pilot screens are tracked in GitHub Issues.

## Documentation

- [Product definition](docs/PRODUCT.md): vision, users, core concepts, MVP scope, and product rules.
- [Requirements](docs/REQUIREMENTS.md): functional requirements, quality constraints, and domain rules.
- [Architecture](docs/ARCHITECTURE.md): technical principles, logical domains, and conceptual data model.
- [Development](docs/DEVELOPMENT.md): local setup, environment variables, Supabase integration, database scripts, and quality checks.
- [Pilot UI design draft](docs/DESIGN.md)
