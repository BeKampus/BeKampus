# Public navigation and search criteria

## Decision

Keep public navigation and its form in `apps/web/components/navigation`. Desktop and mobile share the fields, panels and form state; their layouts remain separate. The feed routes share a layout, while `/search` displays the submitted criteria and allows editing them.

`public-navigation.tsx` is the entry point for the feed and search results. Device-specific files live in `desktop/` and `mobile/`, and both layouts use the navigation components in `shared/`. The search form, field definitions and suggestion hooks live in `search/`, with their UI in `search/components/`.

Store unfinished edits in the form and submitted criteria in the URL. For example, `/search?mode=events&query=deporte&place=Sede+Bogot%C3%A1`. Event searches use `from` and `to` in Bogotá time; community searches use `kind`. The category strip links to a top-level `topic` slug. “Todos” removes that parameter while preserving the other criteria.

The navbar requests up to 12 suggestions from `GET /search/suggestions` by mode, field and text. Preload the current mode’s default names after hydration and places when the form opens. Share those requests for up to 60 seconds and retry failures on the next open. Typed queries remain cancelable. Suggestions use the session-free public Supabase client and private browser caching for 60 seconds on successful responses. The session proxy skips this endpoint and static navigation animations.

## Scope

Issue #27 delivers the navbar and URL handoff. The home and feed content (#32), event detail (#28), and filtering the actual results by the selected criteria (#34) are separate issues. The destination pages are placeholders until those issues are implemented.
