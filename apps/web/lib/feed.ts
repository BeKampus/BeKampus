import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "./supabase/database.types"

type Client = SupabaseClient<Database>

export function feedEvents(
  client: Client,
  limit: number,
  now = new Date(),
  range?: { start: string; end: string }
) {
  const query = client
    .from("events")
    .select(
      "id,title,starts_at,format,location,attendance_mode,cover_url,communities!inner(name),community_campuses(campuses(name))"
    )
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
  kind?: Database["public"]["Enums"]["community_kind"]
) {
  const query = client
    .from("communities")
    .select("slug,name,kind,banner_url,community_campuses(campuses(name))")
    .eq("status", "published")
  if (kind) query.eq("kind", kind)
  return query
    .order("name")
    .order("id")
    .limit(limit)
    .order("campus_id", { referencedTable: "community_campuses" })
    .limit(3, { referencedTable: "community_campuses" })
}

export function feedTopics(client: Client) {
  return client
    .from("topics")
    .select("slug,name")
    .is("parent_id", null)
    .order("name")
    .order("slug")
    .limit(12)
}
