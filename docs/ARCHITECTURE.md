# Architecture

## Status

This document records current architectural principles, not unverified infrastructure choices. Confirm specific implementation decisions against the existing repository before adding dependencies or restructuring the monorepo.

## Approach

- Keep the existing Turborepo monorepo structure unless a concrete requirement justifies changing it.
- Start with a modular application rather than microservices.
- Separate presentation, business rules, and data access.
- Enforce sensitive permissions on the server and use database constraints or transactions where needed.
- Keep a coherent data model for users, communities, events, interests, follows, and registrations.
- Reuse existing tooling from the starter instead of introducing duplicate linting, formatting, or build systems.
- Design the initial model around UNAL Bogotá without prematurely implementing institution-specific administration.
