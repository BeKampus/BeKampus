import { useId, useRef, useState } from "react"
import { ArrowLeft, ChevronDown, Search, X } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { ModeTabs } from "./mode-tabs"
import { SearchPanel, TextField } from "./search-panel"
import type { SearchForm } from "./use-search-form"

export function MobileDrawer({
  form,
  close,
}: {
  form: SearchForm
  close: () => void
}) {
  const panelId = useId()
  const [editing, setEditing] = useState(false)
  const { active, fields, setPanel, clear } = form
  const middle = active === fields.middle.id
  const writing = editing && (active === "query" || active === "place")
  const drawer = useRef<HTMLFormElement>(null)

  const canReset = Boolean(fields.middle.value)

  return (
    <form
      ref={drawer}
      role="search"
      className="relative mx-auto flex h-dvh flex-col gap-3 px-2.5 pt-[max(.5rem,env(safe-area-inset-top))] pb-[max(.75rem,env(safe-area-inset-bottom))] max-[360px]:gap-2 landscape:gap-2"
      onSubmit={async (event) => {
        event.preventDefault()
        if (await form.submit()) close()
      }}
    >
      <div className="grid shrink-0 grid-cols-[1fr_2.5rem] items-center gap-2">
        <ModeTabs
          mode={form.scope}
          onChange={(mode) => {
            setEditing(false)
            form.setPendingMode(mode)
            setPanel("query")
          }}
        />
        <button
          onClick={close}
          type="button"
          aria-label="Cerrar búsqueda"
          className="grid size-10 place-items-center rounded-full border bg-background shadow-md hover:bg-muted"
        >
          <X size={19} aria-hidden />
        </button>
      </div>
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-3 max-[360px]:gap-2",
          !writing &&
            "landscape:grid landscape:grid-cols-[28%_1fr] landscape:grid-rows-2 landscape:gap-2"
        )}
      >
        {fields.ordered.map(({ id, label, value, hint }) => {
          if ((writing && id !== active) || (middle && id === "place"))
            return null
          if (active !== id)
            return (
              <button
                key={id}
                type="button"
                aria-expanded={false}
                onClick={() => {
                  setEditing(false)
                  setPanel(id)
                }}
                className="flex h-[clamp(2.75rem,7dvh,3.5rem)] shrink-0 items-center justify-between gap-4 rounded-2xl bg-background px-5 text-[15px] font-bold shadow-md hover:bg-muted landscape:h-auto landscape:flex-col landscape:justify-center landscape:gap-1 landscape:px-2"
              >
                <span className="shrink-0 text-muted-foreground">{label}</span>
                <span className="max-w-full truncate">{value || hint}</span>
              </button>
            )
          return (
            <section
              key={id}
              className={cn(
                "flex min-h-0 flex-col overflow-hidden rounded-3xl bg-background px-3 shadow-drawer motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1 min-[375px]:px-4 landscape:col-start-2 landscape:row-span-full",
                (active === "dates" || writing) && "flex-1",
                active === "kind" && "landscape:max-h-full landscape:self-start"
              )}
            >
              <div className="flex shrink-0 flex-col gap-3 px-1 pt-5 pb-3 landscape:gap-1 [@media(max-height:500px)]:py-2">
                <h2 className="flex items-center gap-2 text-[22px] leading-7 font-black landscape:text-base">
                  {writing && (
                    <button
                      type="button"
                      aria-label="Mostrar los tres campos"
                      onClick={() => setEditing(false)}
                    >
                      <ArrowLeft size={20} aria-hidden />
                    </button>
                  )}
                  ¿{id === "kind" ? "Qué tipo de comunidad" : label}?
                </h2>
                {(id === "query" || id === "place") && (
                  <TextField
                    field={id}
                    form={form}
                    onEdit={() => setEditing(true)}
                    panelId={panelId}
                  />
                )}
              </div>
              <SearchPanel
                form={form}
                id={panelId}
                mobile
                showSuggestions={id === "query" && !writing}
                onPick={() => {
                  setEditing(false)
                  if (id === "query") setPanel(fields.middle.id)
                  else drawer.current?.querySelector("input")?.blur()
                }}
              />
              {id === "query" && !writing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="grid h-9 shrink-0 place-items-center border-t bg-background text-muted-foreground shadow-fade landscape:hidden"
                  aria-label="Ampliar sugerencias"
                >
                  <ChevronDown size={18} aria-hidden />
                </button>
              )}
            </section>
          )
        })}
      </div>
      <div
        key={middle ? "step" : "submit"}
        className="flex shrink-0 items-center justify-between px-3 pt-3 text-base font-bold [@media(max-height:600px)]:pt-0"
      >
        {middle ? (
          <>
            <button
              type="button"
              onClick={() =>
                canReset ? clear(fields.middle.id) : setPanel("place")
              }
              className="h-12 px-2 hover:underline"
            >
              {canReset ? "Restablecer" : "Omitir"}
            </button>
            <button
              type="button"
              onClick={() => setPanel("place")}
              className="h-12 rounded-xl bg-foreground px-7 text-background hover:opacity-90"
            >
              Siguiente
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="h-12 px-2 hover:underline"
              onClick={() => {
                clear()
                setEditing(false)
                setPanel("query")
              }}
            >
              Borrar todo
            </button>
            <button
              type="submit"
              className="flex h-12 items-center gap-2 rounded-xl bg-brand-strong px-6 text-white hover:brightness-90"
            >
              <Search size={19} strokeWidth={2.5} aria-hidden /> Buscar
            </button>
          </>
        )}
      </div>
    </form>
  )
}
