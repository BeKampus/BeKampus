import { Suspense } from "react"
import Link from "next/link"
import { connection } from "next/server"
import {
  CalendarDays,
  CalendarRange,
  GraduationCap,
  UsersRound,
} from "lucide-react"
import { createPublicClient } from "@/lib/supabase/server"
import {
  bogotaDate,
  searchPath,
  shiftDate,
  type Mode,
  type Search,
} from "@/lib/public-search"
import { CommunityRow, EventRow } from "./sections/catalog-rows"
import { FeedGuide } from "./sections/feed-guide"
import { FeedLoading, sectionTitle } from "./sections/feed-section"
import { FeedTopics } from "./sections/feed-topics"
import { Hero } from "./sections/hero"

const allEvents = { mode: "events" } as const
const allCommunities = { mode: "communities" } as const
const studentGroups = { mode: "communities", kind: "student_group" } as const
const academicGroups = { mode: "communities", kind: "academic_group" } as const
const universityUnits = {
  mode: "communities",
  kind: "university_unit",
} as const

function DiscoveryLinks({
  mode,
  today,
  tomorrow,
  nextSevenDays,
}: {
  mode: Mode
  today: Search
  tomorrow: Search
  nextSevenDays: Search
}) {
  const eventLinks = [
    { label: "Hoy", search: today, Icon: CalendarDays },
    { label: "Mañana", search: tomorrow, Icon: CalendarDays },
    { label: "Próximos 7 días", search: nextSevenDays, Icon: CalendarRange },
  ]
  const communityLinks = [
    { label: "Grupos estudiantiles", search: studentGroups, Icon: UsersRound },
    { label: "Grupos académicos", search: academicGroups, Icon: GraduationCap },
    {
      label: "Unidades universitarias",
      search: universityUnits,
      Icon: UsersRound,
    },
  ]
  const links = mode === "communities" ? communityLinks : eventLinks
  return (
    <nav
      aria-labelledby="discover"
      className="-mb-5 flex flex-wrap items-center justify-between gap-3 md:-mb-8"
    >
      <h2
        id="discover"
        tabIndex={-1}
        className={`${sectionTitle} scroll-mt-44 md:scroll-mt-28`}
      >
        {mode === "communities"
          ? "Busca por tipo de comunidad"
          : "Encuentra un plan"}
      </h2>
      <ul className="flex flex-wrap gap-2.5">
        {links.map(({ label, search, Icon }) => (
          <li key={label}>
            <Link
              href={searchPath(search)}
              prefetch={false}
              className="flex min-h-11 items-center gap-2 rounded-full border border-emerald-900/15 bg-emerald-50 px-2 text-sm font-bold text-[#203d28] transition-colors hover:bg-emerald-100 sm:px-3.5"
            >
              <Icon aria-hidden size={16} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export async function Feed({ mode }: { mode: Mode }) {
  await connection()
  const client = createPublicClient()
  const now = new Date()
  const today = bogotaDate(now)
  const tomorrow = shiftDate(today, 1)
  const todaySearch = { ...allEvents, from: today, to: today }
  const tomorrowSearch = { ...allEvents, from: tomorrow, to: tomorrow }
  const weekSearch = { ...allEvents, from: today, to: shiftDate(today, 6) }

  return (
    <>
      <Hero mode={mode} />
      <div className="mx-auto flex max-w-352 flex-col gap-12 px-5 pt-9 pb-14 md:gap-16 md:px-10 md:pt-13 lg:px-16 [&_a]:scroll-mt-44 [&_a]:scroll-mb-24 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-strong md:[&_a]:scroll-mt-28">
        <DiscoveryLinks
          mode={mode}
          today={todaySearch}
          tomorrow={tomorrowSearch}
          nextSevenDays={weekSearch}
        />
        {mode !== "communities" && (
          <>
            <Suspense>
              <EventRow
                client={client}
                now={now}
                limit={4}
                id="today"
                title="Eventos de hoy"
                search={todaySearch}
                optional
              />
            </Suspense>
            <Suspense>
              <EventRow
                client={client}
                now={now}
                limit={4}
                id="tomorrow"
                title="Eventos de mañana"
                search={tomorrowSearch}
                optional
              />
            </Suspense>
            <Suspense fallback={<FeedLoading title="Próximos eventos" />}>
              <EventRow
                client={client}
                now={now}
                limit={mode === "events" ? 8 : 4}
                id="events"
                title="Próximos eventos"
                search={allEvents}
              />
            </Suspense>
          </>
        )}
        {mode !== "events" && (
          <Suspense fallback={<FeedLoading title="Comunidades" />}>
            <CommunityRow
              client={client}
              limit={mode === "communities" ? 8 : 4}
              id="communities"
              title="Comunidades"
              search={allCommunities}
            />
          </Suspense>
        )}
        {mode === "communities" && (
          <>
            <Suspense>
              <CommunityRow
                client={client}
                limit={4}
                id="student-groups"
                title="Grupos estudiantiles"
                search={studentGroups}
                optional
              />
            </Suspense>
            <Suspense>
              <CommunityRow
                client={client}
                limit={4}
                id="academic-groups"
                title="Grupos académicos"
                search={academicGroups}
                optional
              />
            </Suspense>
          </>
        )}
        <FeedTopics
          client={client}
          mode={mode === "communities" ? "communities" : "events"}
        />
        <FeedGuide mode={mode} />
      </div>
    </>
  )
}
