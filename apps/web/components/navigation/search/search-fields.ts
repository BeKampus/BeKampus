import {
  dateLabel,
  kinds,
  modes,
  type Criteria,
  type Scope,
} from "@/lib/public-search"

export function getFields(scope: Scope, draft: Criteria) {
  const events = scope === "events"
  const query = {
    id: "query",
    label: "Qué buscas",
    hint: "Nombre o palabra clave",
    value: draft.query,
    summary: modes[scope],
  } as const
  const middle = events
    ? {
        id: "dates" as const,
        label: "Cuándo",
        hint: "Agrega fechas",
        value: dateLabel(draft),
        summary: "Cualquier fecha",
      }
    : {
        id: "kind" as const,
        label: "Tipo",
        hint: "Tipo de comunidad",
        value: draft.kind && kinds[draft.kind],
        summary: "Cualquier tipo",
      }
  const place = {
    id: "place",
    label: "Dónde",
    hint: events ? "Explora lugares" : "Universidad o sede",
    value: draft.place,
    summary: "Cualquier lugar",
  } as const
  return { query, middle, place, ordered: [query, middle, place] }
}
