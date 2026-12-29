import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "./supabase/database.types"

type Client = SupabaseClient<Database>

// A row is scoped either to the pilot university or to a topic and its children.
type CatalogFilter =
  | { institution: string; topicIds?: never }
  | { topicIds: number[]; institution?: never }

const eventFields =
  "id,title,starts_at,format,location,attendance_mode,cover_url,communities!inner(name)"
const communityFields = "slug,name,kind,banner_url"
const campus = "community_campuses(campuses(name))"
const universityCampus =
  "community_campuses!inner(campuses!inner(name,institutions!inner(name)))"

export function feedEvents(
  client: Client,
  limit: number,
  now = new Date(),
  range?: { start: string; end: string },
  collection?: CatalogFilter
) {
  const catalog = client.from("events")
  const query = collection?.institution
    ? catalog
        .select(`${eventFields},${universityCampus}`)
        .eq(
          "community_campuses.campuses.institutions.name",
          collection.institution
        )
    : collection?.topicIds
      ? catalog
          .select(`${eventFields},${campus},event_topics!inner(topic_id)`)
          .in("event_topics.topic_id", collection.topicIds)
      : catalog.select(`${eventFields},${campus}`)
  query
    .eq("status", "published")
    .eq("visibility", "public")
    .eq("communities.status", "published")
    .gt("starts_at", now.toISOString())
  if (range) query.gte("starts_at", range.start).lt("starts_at", range.end)
  return query.order("starts_at").order("id").limit(limit)
}

export function feedCommunities(
  client: Client,
  limit: number,
  kind?: Database["public"]["Enums"]["community_kind"],
  collection?: CatalogFilter
) {
  const catalog = client.from("communities")
  const query = collection?.institution
    ? catalog
        .select(`${communityFields},${universityCampus}`)
        .eq(
          "community_campuses.campuses.institutions.name",
          collection.institution
        )
    : collection?.topicIds
      ? catalog
          .select(
            `${communityFields},${campus},community_topics!inner(topic_id)`
          )
          .in("community_topics.topic_id", collection.topicIds)
      : catalog.select(`${communityFields},${campus}`)
  query.eq("status", "published")
  if (kind) query.eq("kind", kind)
  return query
    .order("name")
    .order("id")
    .limit(limit)
    .order("campus_id", { referencedTable: "community_campuses" })
    .limit(3, { referencedTable: "community_campuses" })
}

export async function feedTopics(client: Client) {
  return client
    .from("topics")
    .select("id,slug,name,children:topics(id)")
    .is("parent_id", null)
    .order("name")
    .order("slug")
    .limit(12)
}

export function upcomingMeetings(client: Client, now: Date) {
  return client
    .from("events")
    .select(
      "community_id,title,starts_at,cover_url,communities!inner(name,banner_url)"
    )
    .eq("status", "published")
    .eq("visibility", "public")
    .eq("communities.status", "published")
    .gt("starts_at", now.toISOString())
    .order("starts_at")
    .order("id")
    .limit(16)
}
