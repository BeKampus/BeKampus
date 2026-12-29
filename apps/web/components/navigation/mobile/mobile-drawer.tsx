import { useId, useLayoutEffect, useRef, useState } from "react"
import { ChevronDown, Search, X } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { ModeTabs } from "../shared/mode-tabs"
import { SearchPanel, TextField } from "../search/components/search-panel"
import type { SearchForm } from "../search/use-search-form"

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

  const submitted = useRef(false)

  useLayoutEffect(() => {
    const element = drawer.current
    if (!element?.closest("dialog[open]")) return

    const { body } = document
    const scrollY = window.scrollY
    const { position, top, width } = body.style
    body.style.position = "fixed"
    body.style.top = `-${scrollY}px`
    body.style.width = "100%"

    return () => {
      Object.assign(body.style, { position, top, width })
      window.scrollTo({
        top: submitted.current ? 0 : scrollY,
        behavior: "instant",
      })
    }
  }, [])

  useLayoutEffect(() => {
    const list = document.getElementById(panelId)
    const formElement = drawer.current
    if (!writing || !list || !formElement) return

    const viewport = window.visualViewport

    // Safari can pan the visual viewport independently of a locked document.
    // Anchor the two rows to its top while keeping the full-height sheet.
    const alignSheet = () => {
      if (!viewport) return
      const offset = viewport.scale === 1 ? viewport.offsetTop : 0
      formElement.style.top = `${offset}px`
      // Safari may report the toolbar as visible space. Keep clearance for
      // its controls, and let longer lists finish near mid-screen when typing.
      const height = formElement.clientHeight
      const covered = Math.max(0, height - viewport.height)
      const keyboardOpen = covered > height * 0.2
      const tail = keyboardOpen ? Math.max(covered, height / 2) : covered
      list.style.setProperty("--suggestion-tail", `${tail}px`)
    }

    alignSheet()
    window.addEventListener("resize", alignSheet)
    viewport?.addEventListener("resize", alignSheet)
    viewport?.addEventListener("scroll", alignSheet)
    formElement.addEventListener("touchstart", alignSheet, { passive: true })
    return () => {
      window.removeEventListener("resize", alignSheet)
      viewport?.removeEventListener("resize", alignSheet)
      viewport?.removeEventListener("scroll", alignSheet)
      formElement.removeEventListener("touchstart", alignSheet)
      formElement.style.removeProperty("top")
      list.style.removeProperty("--suggestion-tail")
    }
  }, [writing, panelId, active])

  const canReset = Boolean(fields.middle.value)

  return (
    <form
      ref={drawer}
      role="search"
      data-writing={writing}
      className="group/drawer absolute inset-x-0 mx-auto flex h-full flex-col gap-3 px-2.5 pt-[max(.5rem,env(safe-area-inset-top))] pb-[max(.75rem,env(safe-area-inset-bottom))] data-[writing=true]:overflow-clip data-[writing=true]:px-0 data-[writing=true]:pb-0 max-[360px]:gap-2 landscape:gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void form.submit(() => {
          submitted.current = true
        })
      }}
    >
      <div
        className={cn(
          "grid shrink-0 grid-cols-[1fr_2.5rem] items-center gap-2",
          writing && "hidden"
        )}
      >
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
                writing &&
                  "grid grid-rows-[auto_minmax(0,1fr)] overflow-clip rounded-none shadow-none",
                (active === "dates" || writing) && "flex-1",
                active === "kind" && "landscape:max-h-full landscape:self-start"
              )}
            >
              <div
                className={cn(
                  "flex shrink-0 flex-col gap-3 px-1 pt-5 pb-3 landscape:gap-1 [@media(max-height:500px)]:py-2",
                  writing && "z-10 bg-background shadow-fade"
                )}
              >
                <h2
                  className={cn(
                    "text-[22px] leading-7 font-black landscape:text-base",
                    writing && "sr-only"
                  )}
                >
                  ¿{id === "kind" ? "Qué tipo de comunidad" : label}?
                </h2>
                {(id === "query" || id === "place") && (
                  <TextField
                    onBack={
                      writing
                        ? () => {
                            drawer.current?.querySelector("input")?.blur()
                            form.setInput(undefined)
                            setEditing(false)
                          }
                        : undefined
                    }
                    field={id}
                    form={form}
                    onEdit={() => setEditing(true)}
                    panelId={panelId}
                  />
                )}
              </div>
              <SearchPanel
                key={writing ? "expanded" : "preview"}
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
        className={cn(
          "flex shrink-0 items-center justify-between px-3 pt-3 text-base font-bold [@media(max-height:600px)]:pt-0",
          writing && "hidden"
        )}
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
              disabled={form.submitting}
              className="flex h-12 items-center gap-2 rounded-xl bg-brand-strong px-6 text-white enabled:hover:brightness-90"
            >
              <Search size={19} strokeWidth={2.5} aria-hidden /> Buscar
            </button>
          </>
        )}
      </div>
    </form>
  )
}
