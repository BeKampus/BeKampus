import { shiftDate, type Mode, type Search } from "@/lib/public-search"

const university = "Universidad Nacional de Colombia"

export type Collection = {
  id: string
  title: string
  search: Search
  optional?: boolean
}

const campusRows: Collection[] = [
  {
    id: "events",
    title: "Eventos en la UNAL",
    search: { mode: "events", place: university },
  },
  {
    id: "communities",
    title: "Comunidades de la UNAL",
    search: { mode: "communities", place: university },
  },
]

export const communityRows = [
  {
    id: "student-groups",
    title: "Grupos estudiantiles",
    search: { mode: "communities", kind: "student_group" },
  },
  {
    id: "academic-groups",
    title: "Grupos académicos",
    search: { mode: "communities", kind: "academic_group" },
  },
  {
    id: "units",
    title: "Unidades universitarias",
    search: { mode: "communities", kind: "university_unit" },
    optional: true,
  },
] as const

export function collections(mode: Mode, today: string): readonly Collection[] {
  if (mode === "all") return campusRows
  if (mode === "communities") return communityRows

  return [
    {
      id: "today",
      title: "Hoy y mañana",
      search: { mode: "events", from: today, to: shiftDate(today, 1) },
    },
    {
      id: "events",
      title: "Más planes en los próximos 7 días",
      search: {
        mode: "events",
        from: shiftDate(today, 2),
        to: shiftDate(today, 6),
      },
    },
    {
      id: "next-week",
      title: "Para ir planeando",
      search: {
        mode: "events",
        from: shiftDate(today, 7),
        to: shiftDate(today, 13),
      },
      optional: true,
    },
  ]
}
