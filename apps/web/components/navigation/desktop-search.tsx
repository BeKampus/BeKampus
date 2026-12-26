import { useEffect, useRef, useId, type RefObject } from "react"
import { Search } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { modes, type Field } from "@/lib/public-search"
import { ModeIcon } from "./mode-tabs"
import { ClearField, TextField, SearchPanel } from "./search-panel"
import type { SearchForm } from "./use-search-form"

type Expand = (id: Field, trigger: HTMLButtonElement) => void

function searchLayer(visible: boolean) {
  return cn(
    "absolute inset-0 motion-safe:transition-opacity",
    visible
      ? "motion-safe:delay-75 motion-safe:duration-150 motion-safe:ease-out"
      : "opacity-0 motion-safe:duration-75 motion-safe:ease-in"
  )
}

function CompactSearch({
  form,
  expanded,
  expand,
}: {
  form: SearchForm
  expanded: boolean
  expand: Expand
}) {
  return (
    <div
      role="group"
      aria-label="Abrir búsqueda"
      inert={expanded}
      className={cn(
        searchLayer(!expanded),
        "flex text-sm font-bold max-lg:text-[13px]"
      )}
    >
      {form.summary.ordered.map(({ id, value, summary, label }) => {
        const text =
          id === "query" && !form.results
            ? modes[form.current]
            : value || summary
        return (
          <button
            data-segment=""
            type="button"
            key={id}
            onClick={(event) => expand(id, event.currentTarget)}
            aria-label={label + ", " + text}
            className="relative flex min-w-0 flex-auto items-center justify-center gap-1 px-2 after:absolute after:right-0 after:h-6 after:w-px after:bg-foreground/15 first:pl-3 focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none nth-3:after:hidden max-lg:px-1"
          >
            {id === "query" && (
              <ModeIcon mode={form.current} className="size-7" />
            )}
            <span className="truncate">{text}</span>
          </button>
        )
      })}
      <button
        type="button"
        data-segment=""
        aria-label="Abrir búsqueda"
        onClick={(event) => expand("query", event.currentTarget)}
        className="grid shrink-0 place-items-center pr-2 focus-visible:outline-none focus-visible:[&>span]:ring-2 focus-visible:[&>span]:ring-foreground"
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand text-white">
          <Search size={16} strokeWidth={3} aria-hidden />
        </span>
      </button>
    </div>
  )
}

function SearchFields({
  form,
  expanded,
  panelId,
}: {
  form: SearchForm
  expanded: boolean
  panelId: string
}) {
  const { fields, active, setPanel } = form
  return (
    <div
      inert={!expanded}
      className={cn(searchLayer(expanded), "grid grid-cols-3")}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 w-1/3 rounded-full bg-background shadow-field motion-safe:transition-[translate,opacity] motion-safe:duration-250 motion-safe:ease-out",
          !active && "opacity-0",
          active === "place"
            ? "translate-x-[200%]"
            : active === fields.middle.id && "translate-x-full"
        )}
      />
      {fields.ordered.map(({ id, label, hint, value }, index) => {
        const selected = active === id
        const text = id === "query" || id === "place"
        return (
          <div
            key={id}
            className={cn(
              "peer relative flex min-w-0 items-center rounded-full transition-colors",
              !selected && "hover:bg-foreground/5",
              index > 0 &&
                !selected &&
                fields.ordered[index - 1]?.id !== active &&
                "before:absolute before:h-8 before:w-px before:bg-foreground/15 peer-hover:before:opacity-0 hover:before:opacity-0"
            )}
          >
            {selected && text ? (
              <label
                className="flex h-full min-w-0 flex-1 cursor-text flex-col justify-center pr-2 pl-5 lg:pl-8"
                onClick={(event) => {
                  event.preventDefault()
                  setPanel(null)
                }}
              >
                <span className="text-xs font-bold">{label}</span>
                <TextField field={id} form={form} panelId={panelId} />
              </label>
            ) : (
              <button
                type="button"
                aria-expanded={selected}
                aria-controls={selected ? panelId : undefined}
                onClick={() => setPanel(selected ? null : id)}
                className="flex h-full min-w-0 flex-1 flex-col justify-center rounded-full pr-2 pl-5 text-left lg:pl-8"
              >
                <span className="text-xs font-bold">{label}</span>
                <span
                  className={cn(
                    "w-full truncate text-[15px] leading-5",
                    value ? "font-bold" : "text-muted-foreground"
                  )}
                >
                  {value || hint}
                </span>
              </button>
            )}
            {selected && value && <ClearField form={form} field={id} />}
            {id === "place" && (
              <button
                type="submit"
                aria-label="Buscar"
                className={cn(
                  "mx-2 flex h-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand font-bold text-white hover:bg-brand-strong motion-safe:transition-[width,background-color] motion-safe:duration-200",
                  active
                    ? "w-[92px] gap-1 bg-brand-strong lg:w-[104px] lg:gap-2"
                    : "w-12"
                )}
              >
                <Search size={20} strokeWidth={2.5} aria-hidden />
                {active && "Buscar"}
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

function DesktopPanel({
  form,
  id,
  onPick,
}: {
  form: SearchForm
  id: string
  onPick: () => void
}) {
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = content.current!
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        node.parentElement?.style.setProperty(
          "--panel-height",
          entry.contentRect.height + "px"
        )
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const { active } = form
  return (
    <div
      className={cn(
        "absolute top-full z-10 mt-3 h-(--panel-height) -translate-x-1/2 overflow-hidden rounded-[2rem] bg-background shadow-panel motion-safe:transition-[left,width,height,opacity] motion-safe:duration-250 motion-safe:ease-out dark:ring dark:ring-border",
        active === "query"
          ? "left-1/4 w-1/2"
          : active === "place"
            ? "left-3/4 w-1/2"
            : "left-1/2 w-[40rem]",
        // Hold the horizontal position and width until the panel has faded out.
        !active &&
          "pointer-events-none opacity-0 motion-safe:delay-[100ms,100ms,0ms,0ms] motion-safe:duration-100"
      )}
    >
      <div
        ref={content}
        className={cn(
          "relative left-1/2 -translate-x-1/2",
          active === "query" || active === "place"
            ? "w-[min(25rem,50vw-2rem)] lg:w-[26.5rem] xl:w-[28rem]"
            : "w-[40rem]"
        )}
      >
        <SearchPanel id={id} form={form} onPick={onPick} />
      </div>
    </div>
  )
}

export function DesktopSearch({
  form,
  bar,
  expanded,
  expand,
  onSubmit,
}: {
  form: SearchForm
  bar: RefObject<HTMLFormElement | null>
  expanded: boolean
  expand: Expand
  onSubmit: () => void
}) {
  const panelId = useId()
  const { active, setPanel } = form
  return (
    <form
      ref={bar}
      role="search"
      onSubmit={async (event) => {
        event.preventDefault()
        if (await form.submit()) onSubmit()
      }}
      className={cn(
        "absolute top-4 left-1/2 z-10 -translate-x-1/2 motion-safe:transition-[width,height,translate,margin] motion-safe:duration-300 motion-safe:ease-out",
        expanded
          ? "h-[68px] w-[min(50rem,100vw-4rem)] translate-y-[72px] lg:w-[53rem] xl:w-[56rem]"
          : "h-12 w-[24rem] lg:w-[25.5rem] xl:w-[27rem]"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 overflow-hidden rounded-full ring-1 ring-foreground/10 transition-[box-shadow,background-color] duration-200 motion-reduce:transition-none",
          active
            ? "bg-track"
            : expanded
              ? "bg-background shadow-search"
              : "bg-background shadow-sm"
        )}
      >
        <CompactSearch form={form} expanded={expanded} expand={expand} />
        <SearchFields form={form} expanded={expanded} panelId={panelId} />
      </div>
      <DesktopPanel
        form={form}
        id={panelId}
        onPick={() => {
          if (active === "query") setPanel(form.fields.middle.id)
          else bar.current?.querySelector("input")?.focus()
        }}
      />
    </form>
  )
}
