import type { NextRequest } from "next/server"

import {
  eventDetail,
  getCampuses,
  locationLabel,
  publishedCommunities,
  searchPattern,
  upcomingEvents,
} from "@/lib/search-suggestions"
import {
  kinds,
  searchText,
  suggestionTtlSeconds,
  normalize,
  type Scope,
  type Suggestion,
} from "@/lib/public-search"
import { createPublicClient } from "@/lib/supabase/server"

const limit = 12
type Client = ReturnType<typeof createPublicClient>

function takeSuggestions(items: Suggestion[], text: string) {
  const term = normalize(text)
  const unique = new Map<string, Suggestion>()
  for (const item of items) {
    const key = normalize(item.name)
    if (!unique.has(key)) unique.set(key, item)
  }
  const exact = term ? unique.get(term) : undefined
  if (exact) unique.delete(term)
  return (exact ? [exact, ...unique.values()] : [...unique.values()]).slice(
    0,
    limit
  )
}

async function names(
  client: Client,
  mode: Scope,
  text: string
): Promise<Suggestion[]> {
  const pattern = searchPattern(text)
  const topics = client.from("topics").select("name").order("name").limit(limit)
  if (pattern) topics.regexIMatch("name", pattern)

  async function titles(): Promise<Suggestion[]> {
    if (mode === "events") {
      const events = upcomingEvents(client).limit(limit)
      if (pattern) events.regexIMatch("title", pattern)
      const { data } = await events.throwOnError()
      return data.map((event) => ({
        name: event.title,
        detail: eventDetail(event),
        icon: "event",
      }))
    }
    const communities = publishedCommunities(client).limit(limit)
    if (pattern) communities.regexIMatch("name", pattern)
    const { data } = await communities.throwOnError()
    return data.map(({ name, kind }) => ({
      name,
      detail: kinds[kind],
      icon: "community",
    }))
  }

  const [items, { data }] = await Promise.all([titles(), topics.throwOnError()])
  const keywords = data.map(({ name }): Suggestion => ({
    name,
    detail: "Tema",
    icon: "keyword",
  }))
  // Keep matching topics visible even when many event or community names match.
  const candidates = text
    ? [...keywords.slice(0, 3), ...items, ...keywords.slice(3)]
    : [...items, ...keywords]
  return takeSuggestions(candidates, text)
}

async function venues(client: Client, text: string): Promise<Suggestion[]> {
  // Several upcoming events can use the same venue. Keep a bounded candidate
  // set before deduplicating, and look up an exact match if that set is full.
  const candidateLimit = limit * 3
  const events = upcomingEvents(client)
    .not("location", "is", null)
    .limit(candidateLimit)
  if (text) events.regexIMatch("location", searchPattern(text))
  const { data } = await events.throwOnError()
  if (
    text &&
    data.length === candidateLimit &&
    !data.some(
      ({ location }) => location && normalize(location) === normalize(text)
    )
  ) {
    const { data: exact } = await upcomingEvents(client)
      .not("location", "is", null)
      .regexIMatch("location", "^" + searchPattern(text) + "$")
      .limit(1)
      .throwOnError()
    data.unshift(...exact)
  }
  return data.flatMap(({ location, community_campuses }) => {
    const campus = community_campuses?.campuses
    return location
      ? [
          {
            name: location,
            detail: campus ? locationLabel(campus.name) : "Lugar del evento",
            icon: "building" as const,
          },
        ]
      : []
  })
}

async function places(client: Client, mode: Scope, text: string) {
  const [campuses, locations] = await Promise.all([
    getCampuses(client),
    mode === "events" ? venues(client, text) : [],
  ])
  if (campuses.error) throw campuses.error
  const matches: Suggestion[] = []
  const term = normalize(text)
  function add(item: Suggestion) {
    if (normalize(item.name).includes(term)) matches.push(item)
  }
  for (const campus of campuses.data) {
    const institution = campus.institutions?.name
    if (institution)
      add({ name: institution, detail: "Todas las sedes", icon: "campus" })
    add({
      name: locationLabel(campus.name),
      detail: institution ?? "Sede",
      icon: "campus",
    })
  }
  locations.forEach(add)
  return takeSuggestions(matches, text)
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const mode = params.get("mode")
  const field = params.get("field")
  if (
    (mode !== "events" && mode !== "communities") ||
    (field !== "query" && field !== "place")
  ) {
    return Response.json([], {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    })
  }
  const text = searchText(field, params.get("text") ?? undefined) ?? ""
  try {
    const client = createPublicClient()
    return Response.json(
      await (field === "place"
        ? places(client, mode, text)
        : names(client, mode, text)),
      {
        headers: {
          "Cache-Control": `private, max-age=${suggestionTtlSeconds}`,
        },
      }
    )
  } catch {
    return Response.json([], {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    })
  }
}
