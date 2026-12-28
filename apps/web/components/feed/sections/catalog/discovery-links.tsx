import { FeedLink } from "@/components/feed/feed-link"
import {
  CalendarDays,
  CalendarRange,
  GraduationCap,
  Landmark,
  LayoutGrid,
  UsersRound,
} from "lucide-react"
import { searchPath, shiftDate, type Mode } from "@/lib/public-search"
import { sectionTitle } from "../feed-section"
import { communityRows } from "./collections"

const communityIcons = {
  student_group: UsersRound,
  academic_group: GraduationCap,
  university_unit: Landmark,
}
const communityLinks = [
  { label: "Todas", search: { mode: "communities" }, Icon: LayoutGrid },
  ...communityRows.map(({ title, search }) => ({
    label: title,
    search,
    Icon: communityIcons[search.kind],
  })),
] as const

function eventLinks(today: string) {
  const tomorrow = shiftDate(today, 1)
  return [
    { label: "Todos", search: { mode: "events" }, Icon: LayoutGrid },
    {
      label: "Hoy",
      search: { mode: "events", from: today, to: today },
      Icon: CalendarDays,
    },
    {
      label: "Mañana",
      search: { mode: "events", from: tomorrow, to: tomorrow },
      Icon: CalendarDays,
    },
    {
      label: "Próximos 7 días",
      search: { mode: "events", from: today, to: shiftDate(today, 6) },
      Icon: CalendarRange,
    },
  ] as const
}

export function DiscoveryLinks({ mode, today }: { mode: Mode; today: string }) {
  const groups = mode === "communities"
  const links = groups ? communityLinks : eventLinks(today)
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
        {groups ? "Busca por tipo de comunidad" : "Encuentra un plan"}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {links.map(({ label, search, Icon }) => (
          <li key={label}>
            <FeedLink
              href={searchPath(search)}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-emerald-900/15 bg-emerald-50 px-3 text-sm font-bold text-[#203d28] transition-colors hover:bg-emerald-100 sm:px-3.5"
            >
              <Icon aria-hidden size={16} />
              {label}
            </FeedLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
