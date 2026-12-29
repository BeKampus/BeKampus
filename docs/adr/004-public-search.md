# Public navigation and search criteria

## Decision

Desktop and mobile use the same public search form state and criteria, with layouts suited to each device.

Keep unfinished edits in the form and committed criteria in the `/search` URL. This makes a search shareable and lets browser history restore its filters. Event dates (`from` and `to`) are interpreted in Bogotá time. Community searches use `kind`. Topics use a top-level slug and can be cleared independently of the other filters.

Serve suggestions through `GET /search/suggestions` using the public, session-free catalog. Autocomplete queries are bounded and separate from submitting a search.
