import type { KeyboardEvent } from "react"
import {
  Building2,
  CalendarDays,
  Check,
  Hash,
  Landmark,
  MapPin,
  Search,
  UsersRound,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { normalize, type TextFieldId } from "@/lib/public-search"
import { useSuggestions } from "../use-suggestions"
import type { SearchForm } from "../use-search-form"

const icons = {
  event: [CalendarDays, "bg-rose-50 text-rose-600"],
  community: [UsersRound, "bg-violet-50 text-violet-600"],
  keyword: [Hash, "bg-sky-50 text-sky-700"],
  campus: [Landmark, "bg-amber-50 text-amber-700"],
  building: [Building2, "bg-blue-50 text-blue-600"],
} as const
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
  event.preventDefault()
  const list = event.currentTarget
  const buttons = Array.from(list.querySelectorAll("button"))
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  if (index === 0 && event.key === "ArrowUp") {
    list.closest("form")?.querySelector("input")?.focus()
  } else {
    buttons[index + (event.key === "ArrowDown" ? 1 : -1)]?.focus()
  }
}

export function Suggestions({
  places,
  value,
  onPick,
  field,
  scope,
}: {
  places: SearchForm["places"]
  value?: string
  onPick: (name: string) => void
  field: TextFieldId
  scope: SearchForm["scope"]
}) {
  const text = value?.trim()
  const place = field === "place"
  const queries = useSuggestions(
    scope,
    "query",
    place ? undefined : (text ?? "")
  )
  const { items: matches, loading, error } = place ? places : queries
  const selected =
    place &&
    text &&
    matches.find((item) => normalize(item.name) === normalize(text))
  const title = place
    ? "Lugares sugeridos"
    : scope === "events"
      ? "Eventos sugeridos"
      : "Comunidades sugeridas"
  return (
    <div onKeyDown={moveFocus} className="px-1 py-1 md:p-4 lg:p-6">
      {text ? null : <p className="mb-1 px-2 text-[13px]">{title}</p>}
      {loading && (
        <div role="status" className="grid gap-4 p-2 motion-safe:animate-pulse">
          <span className="sr-only">Cargando sugerencias…</span>
          {[0, 1, 2, 3].map((row) => (
            <div key={row} aria-hidden className="flex items-center gap-3">
              <span className="size-12 rounded-xl bg-muted" />
              <div className="grid flex-1 gap-2">
                <span className="h-3 w-2/3 rounded-full bg-muted" />
                <span className="h-2 w-1/2 rounded-full bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}
      {error && (
        <p role="status" className="p-2 text-sm">
          No pudimos cargar sugerencias. Intenta de nuevo.
        </p>
      )}
      {!loading && !error && !text && !place && matches.length === 0 && (
        <p role="status" className="p-2 text-sm">
          Escribe una palabra para buscar.
        </p>
      )}
      {!loading && !error && matches.length === 0 && place && (
        <p role="status" className="p-2 text-sm">
          No encontramos ese lugar. Prueba con una sede o borra el campo.
        </p>
      )}
      {place && text && matches.length > 0 && (
        <p role="status" className="mb-1 px-2 text-[13px]">
          {selected ? "Lugar seleccionado" : "Elige un lugar de la lista"}
        </p>
      )}
      {text && !place && (
        <button
          type="button"
          onClick={() => onPick(text)}
          className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted">
            <Search aria-hidden size={22} />
          </span>
          <span className="truncate">Buscar «{text}»</span>
        </button>
      )}
      {matches.map(({ name, detail, icon }, index) => {
        const [Icon, color] = icons[icon]
        const Mark = text && place ? MapPin : Icon
        return (
          <button
            key={`${icon}-${name}-${index}`}
            type="button"
            onClick={() => onPick(name)}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted focus-visible:bg-muted md:gap-4"
          >
            <span
              className={cn(
                "grid size-12 shrink-0 place-items-center rounded-xl min-[375px]:size-14",
                text ? "bg-muted" : color
              )}
            >
              <Mark aria-hidden className="size-7" strokeWidth={1.6} />
            </span>
            <span className="leading-5">
              <span className={cn("block text-[15px]", place && "font-bold")}>
                {name}
              </span>
              {(!text || !place) && (
                <span className="block text-sm text-muted-foreground">
                  {detail}
                </span>
              )}
            </span>
            {selected && selected.name === name && (
              <Check
                aria-hidden
                className="ml-auto size-5 shrink-0 text-brand-strong"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
