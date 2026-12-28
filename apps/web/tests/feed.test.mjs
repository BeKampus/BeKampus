import assert from "node:assert/strict"
import test from "node:test"
import { createClient } from "@supabase/supabase-js"
import { feedCommunities, feedEvents, feedTopics } from "../lib/feed.ts"

function catalog(requests) {
  return createClient("http://127.0.0.1:54321", "test", {
    global: {
      async fetch(url) {
        requests.push(new URL(url))
        return Response.json([])
      },
    },
  })
}

test("the agenda uses a public, upcoming-only projection in one bounded request", async () => {
  const requests = []
  const before = Date.now()
  await feedEvents(catalog(requests), 4)
  assert.equal(requests.length, 1)
  const [{ pathname, searchParams: params }] = requests
  assert.equal(pathname, "/rest/v1/events")
  assert.equal(params.get("status"), "eq.published")
  assert.equal(params.get("visibility"), "eq.public")
  assert.equal(params.get("communities.status"), "eq.published")
  const cutoff = params.get("starts_at")
  assert.match(cutoff, /^gt\./)
  assert.ok(Date.parse(cutoff.slice(3)) >= before)
  assert.ok(Date.parse(cutoff.slice(3)) <= Date.now())
  assert.equal(params.get("order"), "starts_at.asc,id.asc")
  assert.equal(params.get("limit"), "4")
  assert.match(params.get("select"), /communities!inner\(name\)/)
  assert.doesNotMatch(
    params.get("select"),
    /\*|created_by|online_url|external_registration_url|registrations/
  )
})

test("communities, nested campuses and root topics have stable, bounded queries", async () => {
  const requests = []
  const client = catalog(requests)
  await feedCommunities(client, 12)
  await feedTopics(client)
  assert.equal(requests.length, 2)
  const [communities, topics] = requests.map((url) => url.searchParams)
  assert.equal(communities.get("status"), "eq.published")
  assert.equal(communities.get("order"), "name.asc,id.asc")
  assert.equal(communities.get("limit"), "12")
  assert.equal(communities.get("community_campuses.limit"), "3")
  assert.equal(communities.get("community_campuses.order"), "campus_id.asc")
  assert.doesNotMatch(communities.get("select"), /\*|contact_email|links/)
  assert.equal(topics.get("parent_id"), "is.null")
  assert.equal(topics.get("order"), "name.asc,slug.asc")
  assert.equal(topics.get("limit"), "12")
})

test("date rows and community types narrow the corresponding catalog queries", async () => {
  const requests = []
  const client = catalog(requests)
  const now = new Date("2026-12-27T02:00:00Z")
  await feedEvents(client, 4, now, {
    start: "2026-12-26T00:00:00-05:00",
    end: "2026-12-27T00:00:00-05:00",
  })
  await feedCommunities(client, 4, "student_group")

  assert.deepEqual(requests[0].searchParams.getAll("starts_at"), [
    "gt.2026-12-27T02:00:00.000Z",
    "gte.2026-12-26T00:00:00-05:00",
    "lt.2026-12-27T00:00:00-05:00",
  ])
  assert.equal(requests[1].searchParams.get("kind"), "eq.student_group")
})

test("campus rows share the institution and have no seven-day cutoff", async () => {
  const requests = []
  const client = catalog(requests)
  const now = new Date("2026-12-28T13:00:00Z")
  const scope = { institution: "Universidad Nacional de Colombia" }
  await feedEvents(client, 8, now, undefined, scope)
  await feedCommunities(client, 8, undefined, scope)

  for (const { searchParams } of requests) {
    assert.equal(
      searchParams.get("community_campuses.campuses.institutions.name"),
      `eq.${scope.institution}`
    )
    assert.match(
      searchParams.get("select"),
      /campuses!inner\(name,institutions!inner/
    )
  }
  assert.deepEqual(requests[0].searchParams.getAll("starts_at"), [
    `gt.${now.toISOString()}`,
  ])
})

test("topic rows match the parent and its children in each catalog", async () => {
  const requests = []
  const client = catalog(requests)
  const scope = { topicIds: [1, 3, 5] }
  await feedEvents(client, 8, new Date(), undefined, scope)
  await feedCommunities(client, 8, undefined, scope)

  const [events, communities] = requests.map((url) => url.searchParams)
  assert.match(events.get("select"), /event_topics!inner/)
  assert.equal(events.get("event_topics.topic_id"), "in.(1,3,5)")
  assert.match(communities.get("select"), /community_topics!inner/)
  assert.equal(communities.get("community_topics.topic_id"), "in.(1,3,5)")
})
