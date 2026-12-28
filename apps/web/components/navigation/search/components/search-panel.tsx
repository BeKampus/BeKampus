import { lazy, Suspense, type ReactNode } from "react"
import { ScrollArea } from "@base-ui/react/scroll-area"
import {
  ArrowLeft,
  BookOpen,
  Check,
  GraduationCap,
  Landmark,
  Search,
  UsersRound,
  X,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import {
  kinds,
  limits,
  type Field,
  type TextFieldId,
} from "@/lib/public-search"
import { Suggestions } from "./suggestions"
import type { SearchForm } from "../use-search-form"

const DatePanel = lazy(() => import("./date-panel"))
const kindIcons = {
  student_group: UsersRound,
  academic_group: GraduationCap,
  university_unit: Landmark,
  other: BookOpen,
}

export function ClearField({
  form,
  field,
}: {
  form: SearchForm
  field: Field
}) {
  return (
    <button
      type="button"
      aria-label="Borrar campo"
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        form.clear(field)
        event.currentTarget.parentElement
          ?.querySelector<HTMLElement>("input,button")
          ?.focus()
      }}
      className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-track md:last:mr-4"
    >
      <X aria-hidden size={15} strokeWidth={2.5} />
    </button>
  )
}

export function TextField({
  form,
  field,
  onBack,
  onEdit,
  panelId,
}: {
  form: SearchForm
  field: TextFieldId
  onBack?: () => void
  onEdit?: () => void
  panelId: string
}) {
  const info = form.fields[field]
  return (
    <div className="flex h-14 min-w-0 items-center gap-2 rounded-xl border border-foreground/50 px-4 focus-within:ring-1 focus-within:ring-foreground md:h-auto md:rounded-none md:border-none md:p-0 md:focus-within:ring-0">
      {onBack ? (
        <button
          type="button"
          aria-label="Mostrar los tres campos"
          onClick={onBack}
          className="-ml-3 grid size-11 shrink-0 place-items-center rounded-full"
        >
          <ArrowLeft size={20} aria-hidden />
        </button>
      ) : (
        <Search aria-hidden className="size-5 shrink-0 md:hidden" />
      )}
      <input
        type="text"
        name={field}
        maxLength={limits[field]}
        autoComplete="off"
        enterKeyHint="search"
        aria-label={info.label}
        placeholder={info.hint}
        aria-controls={panelId}
        value={info.value ?? ""}
        onChange={(event) => form.setInput(event.target.value)}
        onFocus={onEdit}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault()
            document.getElementById(panelId)?.querySelector("button")?.focus()
          }
        }}
        className="w-full min-w-0 truncate bg-transparent text-base font-bold outline-none placeholder:font-normal placeholder:text-muted-foreground md:text-[15px] md:leading-5"
      />
      {info.value && onEdit && <ClearField form={form} field={field} />}
    </div>
  )
}

function PanelViewport({
  id,
  field,
  mobile,
  children,
}: {
  id: string
  field: Field
  mobile: boolean
  children: ReactNode
}) {
  const panelClass =
    "min-h-0 overscroll-contain motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in md:max-h-[min(35rem,100dvh-12.75rem)]"

  if (!mobile && (field === "query" || field === "place")) {
    return (
      <ScrollArea.Root>
        <ScrollArea.Viewport id={id} className={panelClass} tabIndex={-1}>
          <ScrollArea.Content>{children}</ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar className="flex w-5 justify-center py-3">
          <ScrollArea.Thumb className="w-1.25 rounded-full bg-foreground/45 hover:bg-foreground/60" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    )
  }

  return (
    <div
      id={id}
      className={cn(
        panelClass,
        mobile && field === "dates"
          ? "flex flex-1 flex-col overflow-hidden"
          : "overflow-y-auto",
        mobile &&
          (field === "query" || field === "place") &&
          "flex-auto touch-pan-y overscroll-y-none group-data-[writing=true]/drawer:[&>div]:pb-[max(5rem,env(safe-area-inset-bottom),100lvh-100svh+1rem,var(--suggestion-tail,0px)+1rem)]",
        mobile && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      )}
    >
      {children}
    </div>
  )
}

export function SearchPanel({
  form,
  id,
  onPick,
  mobile = false,
  showSuggestions = false,
}: {
  form: SearchForm
  id: string
  onPick: () => void
  mobile?: boolean
  showSuggestions?: boolean
}) {
  const { active, places, draft, update, scope } = form
  if (!active) return null
  return (
    <PanelViewport
      key={`${scope}-${active}`}
      id={id}
      field={active}
      mobile={mobile}
    >
      {active === "dates" ? (
        <Suspense
          fallback={
            <div
              role="status"
              className="grid h-96 gap-4 py-4 motion-safe:animate-pulse md:grid-cols-[1fr_2fr] md:p-8"
            >
              <span className="sr-only">Cargando calendario…</span>
              <div className="grid grid-cols-3 gap-3 md:grid-cols-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="rounded-2xl bg-muted" />
                ))}
              </div>
              <div className="grid grid-cols-7 place-items-center gap-2">
                {Array.from({ length: 35 }, (_, i) => (
                  <span key={i} className="size-6 rounded-full bg-muted" />
                ))}
              </div>
            </div>
          }
        >
          <DatePanel draft={draft} update={update} mobile={mobile} />
        </Suspense>
      ) : active === "kind" ? (
        <div className="grid gap-1 p-2 md:grid-cols-2 md:gap-3 md:p-7">
          {(Object.keys(kinds) as (keyof typeof kinds)[]).map((kind) => {
            const Icon = kindIcons[kind]
            return (
              <button
                type="button"
                key={kind}
                aria-pressed={draft.kind === kind}
                className="flex items-center gap-3 rounded-2xl border border-transparent p-4 text-left font-bold transition-colors hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-muted md:border-border md:p-6"
                onClick={() =>
                  update({ kind: draft.kind === kind ? undefined : kind })
                }
              >
                <Icon aria-hidden strokeWidth={1.6} />
                {kinds[kind]}
                {draft.kind === kind && (
                  <Check aria-hidden className="ml-auto size-5" />
                )}
              </button>
            )
          })}
        </div>
      ) : (
        <Suggestions
          places={places}
          value={showSuggestions ? "" : draft[active]}
          scope={scope}
          field={active}
          onPick={(name) => {
            form.pick(active, name)
            onPick()
          }}
        />
      )}
    </PanelViewport>
  )
}
