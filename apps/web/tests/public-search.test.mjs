import assert from "node:assert/strict"
import test from "node:test"
import process from "node:process"
import { createRequire, registerHooks } from "node:module"
import { pathToFileURL } from "node:url"
import { feedMode, parseSearch, searchPath } from "../lib/public-search.ts"

// Use the same app alias and extensionless TypeScript imports as Next.js.
const app = new URL("../", import.meta.url)
const require = createRequire(import.meta.url)
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/"))
      return nextResolve(new URL(specifier.slice(2) + ".ts", app).href, context)
    if (
      specifier.startsWith("./") &&
      !specifier.endsWith(".ts") &&
      context.parentURL?.startsWith(app.href) &&
      context.parentURL.endsWith(".ts")
    )
      return nextResolve(
        new URL(specifier + ".ts", context.parentURL).href,
        context
      )
    if (specifier.startsWith("next/") && context.conditions.includes("import"))
      return nextResolve(
        pathToFileURL(require.resolve(specifier)).href,
        context
      )
    return nextResolve(specifier, context)
  },
})

const { getFields } =
  await import("../components/navigation/search/search-fields.ts")
const { GET } = await import("../app/search/suggestions/route.ts")
const { initialSuggestions } =
  await import("../components/navigation/search/use-suggestions.ts")
const { getCategories, isCampusPlace } =
  await import("../lib/search-suggestions.ts")
const { config } = await import("../proxy.ts")
const {
  unstable_doesMiddlewareMatch,
} = require("next/experimental/testing/server")

test("search criteria survive the URL round trip", () => {
  const search = {
    mode: "events",
    query: "IA & campus",
    from: "2027-01-10",
    to: "2027-01-12",
    place: "Sede Bogotá",
  }
  const url = new URL(searchPath(search), "https://example.test")
  assert.equal(url.pathname, "/search")
  assert.deepEqual(parseSearch(Object.fromEntries(url.searchParams)), search)
})

test("category links keep existing criteria and Todos removes only the topic", () => {
  const topics = [{ slug: "cultura", name: "Cultura" }]
  for (const params of [
    { mode: "events", from: "2027-01-01", query: "cine" },
    { mode: "communities", kind: "other", place: "Sede Bogotá" },
  ]) {
    const original = parseSearch(params)
    const selected = parseSearch({ ...params, topic: "cultura" }, topics)
    assert.equal(selected.topic, "cultura")
    assert.equal(searchPath(selected), searchPath(original) + "&topic=cultura")
    assert.equal(
      searchPath({ ...selected, topic: undefined }),
      searchPath(original)
    )
    assert.equal(
      parseSearch({ ...params, topic: "unknown" }, topics).topic,
      undefined
    )
  }
})

test("empty fields reuse in-flight and fresh requests, but retry failures", async (t) => {
  let now = 0
  t.mock.method(Date, "now", () => now)
  let fail = false
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "same-origin")
    return Response.json([], { status: fail ? 503 : 200 })
  })
  const first = initialSuggestions("events", "query")
  assert.equal(initialSuggestions("events", "query"), first)
  await first
  await initialSuggestions("events", "query")
  assert.equal(fetch.mock.callCount(), 1)
  await initialSuggestions("events", "place")
  await initialSuggestions("communities", "query")
  assert.equal(fetch.mock.callCount(), 3)
  now += 60_001
  fail = true
  await assert.rejects(initialSuggestions("events", "query"))
  fail = false
  await initialSuggestions("events", "query")
  assert.equal(fetch.mock.callCount(), 5)
})

test("malformed dates and repeated or unknown parameters are ignored", () => {
  const search = parseSearch({
    topic: "unknown",
    query: ["a", "b"],
    from: "2027-02-29",
    to: "2027-03-01",
    kind: "academic_group",
  })
  assert.equal(searchPath(search), "/search?mode=events")
  assert.equal(
    parseSearch({ from: "2028-02-29", to: "2028-02-20" }).to,
    undefined
  )
})

test("community searches keep the kind and omit event dates", () => {
  const search = parseSearch({
    mode: "communities",
    kind: "student_group",
    from: "2027-01-01",
    query: "  robot  ",
  })
  assert.equal(search.query, "robot")
  assert.equal(
    new URL(searchPath(search), "https://example.test").searchParams.get(
      "kind"
    ),
    "student_group"
  )
  assert.equal(search.from, undefined)
  assert.equal(getFields(search.mode, search).middle.value, "Grupo estudiantil")
  assert.equal(getFields("events", search).middle.id, "dates")
})

test("navigation tabs follow the current route", () => {
  assert.equal(feedMode("/"), "all")
  assert.equal(feedMode("/events"), "events")
  assert.equal(feedMode("/events/5"), "events")
  assert.equal(feedMode("/communities/5"), "communities")
  assert.equal(feedMode("/events-archive"), "all")
})

test("public suggestions and navigation animations skip session refresh", () => {
  const matches = (url) =>
    unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })
  assert.equal(matches("/navigation/events.json"), false)
  assert.equal(matches("/search/suggestions?mode=events&field=query"), false)
  assert.equal(matches("/navigation/logo.webp"), false)
  assert.equal(matches("/events/5"), true)
  assert.equal(matches("/search?mode=events"), true)
  assert.equal(matches("/account/data.json"), true)
})

const campus = { id: 5, name: "Bogotá", institutions: { name: "UNAL" } }
const event = {
  id: 1,
  title: "Cultura en el campus",
  starts_at: "2030-01-01T14:00:00Z",
  format: "in_person",
  location: "Sala auxiliar",
  community_campuses: { campuses: { name: "Bogotá" } },
}

test("suggestions are public, bounded, cacheable and preserve topics and exact places", async (t) => {
  const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const oldKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321"
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "fixture-public-key"
  t.after(() => {
    for (const [key, value] of Object.entries({
      NEXT_PUBLIC_SUPABASE_URL: oldUrl,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: oldKey,
    })) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })
  let fail = false
  const calls = []
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const url = new URL(input)
    const table = url.pathname.split("/").pop()
    const params = url.searchParams
    const headers = new Headers(init?.headers)
    assert.equal(url.origin, "http://127.0.0.1:54321")
    assert.equal(headers.has("cookie"), false)
    assert.equal(headers.get("apikey"), "fixture-public-key")
    calls.push({ table, params, revalidate: init?.next?.revalidate })
    if (fail)
      return Response.json({ message: "fixture unavailable" }, { status: 400 })
    if (table === "topics" && params.get("parent_id") === "is.null") {
      assert.equal(params.get("select"), "slug,name")
      return Response.json([{ slug: "cultura", name: "Cultura" }])
    }
    if (table === "topics")
      return Response.json([{ name: "Cultura" }, { name: "Cultura digital" }])
    if (table === "campuses")
      return Response.json([campus, { ...campus, id: 6, name: "Medellín" }])
    if (table === "events") {
      assert.equal(params.get("status"), "eq.published")
      assert.equal(params.get("visibility"), "eq.public")
      if (params.get("limit") === "1")
        return Response.json([{ ...event, location: "Sala" }])
      return Response.json(
        Array.from({ length: Number(params.get("limit")) }, (_, i) => ({
          ...event,
          id: i + 1,
          title: "Cultura " + i,
        }))
      )
    }
    throw new Error("Unexpected fixture table")
  })
  const request = (params) =>
    GET({
      nextUrl: new URL("http://localhost/search/suggestions?" + params),
      headers: new Headers({ cookie: "preview=fixture; session=fixture" }),
    })

  assert.deepEqual(await getCategories(), [
    { slug: "cultura", name: "Cultura" },
  ])
  assert.equal(calls[0].revalidate, 60)
  calls.length = 0
  const response = await request("mode=events&field=query&text=cultura")
  assert.equal(response.status, 200)
  assert.equal(response.headers.get("Cache-Control"), "private, max-age=60")
  assert.equal(response.headers.has("Set-Cookie"), false)
  const names = await response.json()
  assert.equal(names.length, 12)
  assert.equal(names[0].name, "Cultura")
  assert.ok(names.some(({ name }) => name === "Cultura digital"))
  assert.ok(calls.every(({ revalidate }) => revalidate === undefined))

  calls.length = 0
  const places = await (
    await request("mode=events&field=place&text=Sala")
  ).json()
  assert.equal(places[0].name, "Sala")
  assert.equal(places.filter(({ name }) => name === "Sala auxiliar").length, 1)
  assert.ok(
    calls.some(
      ({ table, params }) => table === "events" && params.get("limit") === "1"
    )
  )

  calls.length = 0
  const campuses = await (
    await request("mode=communities&field=place&text=bogota")
  ).json()
  assert.equal(campuses[0].name, "Sede Bogotá")
  assert.deepEqual(
    calls.map(({ table }) => table),
    ["campuses"]
  )

  calls.length = 0
  assert.equal(await isCampusPlace(), false)
  assert.equal(calls.length, 0)
  assert.equal(await isCampusPlace("sede bogota"), true)
  assert.equal(await isCampusPlace("UNAL"), true)
  assert.equal(await isCampusPlace("Sala"), false)
  assert.ok(
    calls.every(
      ({ table, revalidate }) => table === "campuses" && revalidate === 60
    )
  )

  const invalid = await request("mode=unknown&field=place")
  assert.equal(invalid.status, 400)
  assert.equal(invalid.headers.get("Cache-Control"), "no-store")
  fail = true
  assert.equal(await isCampusPlace("Sede Bogotá"), false)
  const unavailable = await request("mode=events&field=query")
  assert.equal(unavailable.status, 503)
  assert.equal(unavailable.headers.get("Cache-Control"), "no-store")
})

test("feed dates follow Bogotá at UTC midnight and round trip through search", async () => {
  const { bogotaDate, shiftDate } = await import("../lib/public-search.ts")
  const today = bogotaDate(new Date("2027-01-01T04:59:59Z"))
  assert.equal(today, "2026-12-31")
  const tomorrow = shiftDate(today, 1)
  assert.equal(tomorrow, "2027-01-01")
  assert.equal(bogotaDate(new Date("2027-01-01T05:00:00Z")), tomorrow)
  const search = { mode: "events", from: tomorrow, to: tomorrow }
  const url = new URL(searchPath(search), "https://bekampus.example")
  assert.deepEqual(parseSearch(Object.fromEntries(url.searchParams)), {
    ...search,
    query: undefined,
    place: undefined,
  })
})
