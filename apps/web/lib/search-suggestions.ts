import { normalize, timeZone } from "./public-search"
import { createPublicClient } from "./supabase/server"

type Client = ReturnType<typeof createPublicClient>

const eventDate = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone,
})

function formatEventDate(startsAt: string) {
  return eventDate.format(new Date(startsAt))
}

export const locationLabel = (campus: string) => `Sede ${campus}`

function createLookupClient() {
  // Topics and campuses are public reference data with infrequent updates.
  return createPublicClient((input, init) =>
    fetch(input, { ...init, next: { revalidate: 60 } })
  )
}

export async function getCategories() {
  const { data } = await createLookupClient()
    .from("topics")
    .select("slug,name")
    .is("parent_id", null)
    .order("name")
  return data
}

export function getCampuses(client: Client) {
  return client.from("campuses").select("name,institutions(name)").order("name")
}

// Campus and institution selections can be reused in both search modes;
// event venues must stay in event searches.
export async function isCampusPlace(place?: string) {
  if (!place) return false
  try {
    const { data, error } = await getCampuses(createLookupClient())
    if (error) return false
    const term = normalize(place)
    return data.some(
      (campus) =>
        normalize(locationLabel(campus.name)) === term ||
        (campus.institutions && normalize(campus.institutions.name) === term)
    )
  } catch {
    return false
  }
}

export function upcomingEvents(supabase: Client) {
  return supabase
    .from("events")
    .select(
      "title,starts_at,location,format,community_campuses(campuses(name))"
    )
    .eq("status", "published")
    .eq("visibility", "public")
    .gt("starts_at", new Date().toISOString())
    .order("starts_at")
    .order("id")
}

export function eventDetail(event: {
  starts_at: string
  location: string | null
  format: string
  community_campuses: { campuses: { name: string } | null } | null
}) {
  const campus = event.community_campuses?.campuses
  const place = event.location ?? (campus ? locationLabel(campus.name) : null)
  return [
    formatEventDate(event.starts_at),
    place ?? (event.format === "online" ? "En línea" : null),
  ]
    .filter(Boolean)
    .join(" · ")
}

export function publishedCommunities(supabase: Client) {
  return supabase
    .from("communities")
    .select("name,kind")
    .eq("status", "published")
    .order("name")
    .order("id")
}

// Match literal input with or without Spanish accents, including in suggestions.
export function searchPattern(text: string) {
  const letters: Record<string, string> = {
    a: "[aá]",
    e: "[eé]",
    i: "[ií]",
    o: "[oó]",
    u: "[uúü]",
    n: "[nñ]",
  }
  return normalize(text)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[aeioun]/g, (letter) => letters[letter]!)
}
