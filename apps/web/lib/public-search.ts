export const modes = {
  all: "Todo",
  events: "Eventos",
  communities: "Comunidades",
}

export const kinds = {
  student_group: "Grupo estudiantil",
  academic_group: "Grupo académico",
  university_unit: "Unidad universitaria",
  other: "Otro",
}

export type Mode = keyof typeof modes
export type Scope = Exclude<Mode, "all">
export type TextFieldId = "query" | "place"
export type Field = TextFieldId | "dates" | "kind"
export type Topic = { slug: string; name: string }
export type Criteria = {
  query?: string
  from?: string
  to?: string
  kind?: keyof typeof kinds
  place?: string
}
export type Search = Criteria & { mode: Scope; topic?: string }

export type Suggestion = {
  name: string
  detail: string
  icon: "event" | "community" | "keyword" | "campus" | "building"
}

export const feedPaths = {
  all: "/",
  events: "/events",
  communities: "/communities",
} as const

export function feedMode(path: string): Mode {
  if (path === feedPaths.events || path.startsWith(feedPaths.events + "/"))
    return "events"
  if (
    path === feedPaths.communities ||
    path.startsWith(feedPaths.communities + "/")
  )
    return "communities"
  return "all"
}

export const suggestionTtlSeconds = 60
export const suggestionsPath = "/search/suggestions"

export function searchPath({
  mode,
  query,
  place,
  from,
  to,
  kind,
  topic,
}: Search) {
  const params = new URLSearchParams({ mode })
  const filters =
    mode === "events" ? { query, place, from, to } : { query, place, kind }
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  if (topic) params.set("topic", topic)
  return `/search?${params}`
}

export const limits = { query: 120, place: 160 }

type Params = Record<string, string | string[] | undefined>

function validDay(day: Params[string]) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return
  const date = new Date(day)
  if (Number.isFinite(date.valueOf()) && date.toISOString().startsWith(day))
    return day
}

export function searchText(field: TextFieldId, value: Params[string]) {
  return typeof value === "string"
    ? value.trim().slice(0, limits[field]) || undefined
    : undefined
}

export function parseSearch(params: Params, topics: Topic[] = []): Search {
  const mode = params.mode === "communities" ? "communities" : "events"
  const search: Search = {
    mode,
    query: searchText("query", params.query),
    place: searchText("place", params.place),
  }
  const topic = topics.find(({ slug }) => slug === params.topic)
  if (topic) search.topic = topic.slug
  if (mode === "events") {
    search.from = validDay(params.from)
    const end = validDay(params.to)
    if (search.from && end && end >= search.from) search.to = end
  } else {
    search.kind = (Object.keys(kinds) as (keyof typeof kinds)[]).find(
      (key) => key === params.kind
    )
  }
  return search
}

export const timeZone = "America/Bogota"
const calendarDate = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export function bogotaDate(date: Date) {
  return calendarDate.format(date)
}

export function shiftDate(day: string, days: number) {
  const date = new Date(day + "T00:00:00Z")
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const shortDate = new Intl.DateTimeFormat("es-CO", {
  timeZone,
  day: "numeric",
  month: "short",
})

export function dateLabel({ from, to }: Criteria) {
  if (!from) return ""
  const start = new Date(from + "T12:00:00Z")
  if (!to || to === from) return shortDate.format(start)
  const end = new Date(to + "T12:00:00Z")
  if (from.slice(0, 7) === to.slice(0, 7))
    return shortDate.formatRange(start, end)
  return shortDate.format(start) + " – " + shortDate.format(end)
}

export function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
}
