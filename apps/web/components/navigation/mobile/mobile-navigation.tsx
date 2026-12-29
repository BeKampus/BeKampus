import Link from "next/link"
import { feedPaths } from "@/lib/public-search"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  ArrowLeft,
  CircleUserRound,
  Search,
  SlidersHorizontal,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Notch } from "../shared/notch"
import { ModeTabs } from "../shared/mode-tabs"
import { MobileDrawer } from "./mobile-drawer"
import type { SearchForm } from "../search/use-search-form"

function MobileTrigger({
  fields,
  onOpen,
}: {
  fields?: SearchForm["summary"]
  onOpen: () => void
}) {
  return (
    <div className="mx-auto flex items-center gap-2 px-5 py-2.5">
      {fields && (
        <Link
          href={feedPaths.all}
          aria-label="Volver al inicio"
          className="grid size-10 place-items-center rounded-full hover:bg-muted"
        >
          <ArrowLeft size={20} aria-hidden />
        </Link>
      )}
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="flex h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-foreground/15 bg-background px-3 text-[15px] font-bold shadow-trigger transition-shadow hover:shadow-lg"
      >
        {fields ? (
          <span className="min-w-0">
            <span className="block truncate">
              {fields.query.value || fields.query.summary}
            </span>
            <span className="block truncate text-[13px] font-normal text-muted-foreground">
              {fields.middle.value || fields.middle.summary} ·{" "}
              {fields.place.value || fields.place.summary}
            </span>
          </span>
        ) : (
          <>
            <Search size={17} strokeWidth={2.5} aria-hidden />
            Empieza tu búsqueda
          </>
        )}
      </button>
      {fields && (
        <button
          type="button"
          className="grid size-10 place-items-center"
          disabled
          aria-label="Filtros"
        >
          <SlidersHorizontal size={18} aria-hidden />
        </button>
      )}
    </div>
  )
}

export function MobileNavigation({
  form,
  children,
}: {
  form: SearchForm
  children?: ReactNode
}) {
  const drawer = useRef<HTMLDialogElement>(null)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useLayoutEffect(() => {
    if (!form.active) drawer.current?.close()
  }, [form.active])

  useEffect(() => {
    let last = window.scrollY
    function trackScroll() {
      if (drawer.current?.open) return
      const y = Math.max(0, window.scrollY)
      setScrolled(y > 0)
      if (y > 0 && Math.abs(y - last) < 5) return
      setHidden(y > 48 && y > last)
      last = y
    }
    trackScroll()
    window.addEventListener("scroll", trackScroll, { passive: true })
    return () => window.removeEventListener("scroll", trackScroll)
  }, [])
  return (
    <nav className="md:hidden" aria-label="Navegación móvil">
      <div
        className={cn(
          "fixed inset-x-0 top-0 bg-background pt-[env(safe-area-inset-top)] transition-shadow motion-reduce:transition-none",
          scrolled && "shadow-md"
        )}
      >
        <MobileTrigger
          fields={form.results ? form.summary : undefined}
          onOpen={() => {
            form.setPanel("query")
            drawer.current?.showModal()
          }}
        />
        {children ?? (
          <div className="group/feed" data-collapsed={hidden}>
            <ModeTabs mode={form.current} />
          </div>
        )}
      </div>
      <div
        onFocusCapture={() => setHidden(false)}
        className={cn(
          "fixed left-1/2 flex -translate-x-1/2 items-center p-1.5 text-sm font-bold motion-safe:transition-transform motion-safe:duration-250",
          form.results
            ? "bottom-[max(1rem,env(safe-area-inset-bottom))] w-[min(21rem,100%-2rem)] rounded-full border border-foreground/10 bg-background/95 shadow-dock backdrop-blur-xl"
            : "bottom-0 w-[min(18rem,100%-4rem)] rounded-t-3xl bg-background pb-[calc(1rem+env(safe-area-inset-bottom))] drop-shadow-[0_-3px_8px_rgb(0_0_0/0.12)]",
          hidden && "translate-y-[calc(100%+2rem+env(safe-area-inset-bottom))]"
        )}
      >
        {!form.results && <Notch inverted />}
        <Link
          href={feedPaths.all}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand-strong text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
        >
          <Search aria-hidden size={19} />
          Explorar
        </Link>
        <button
          type="button"
          disabled
          className="flex h-11 flex-1 items-center justify-center gap-2 text-muted-foreground"
        >
          <CircleUserRound aria-hidden size={20} strokeWidth={1.6} />
          Ingresar
        </button>
      </div>
      {/* Safari samples a full-width fixed background at the bottom edge. */}
      {!form.results && !hidden && (
        <div
          aria-hidden
          className="fixed inset-x-0 bottom-0 h-[calc(1rem+env(safe-area-inset-bottom))] bg-background"
        />
      )}
      <dialog
        ref={drawer}
        data-navigation-drawer
        aria-label="Buscar en BeKampus"
        onClose={() => {
          form.setPanel(null)
          form.restore()
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip overscroll-none bg-muted text-foreground backdrop:bg-muted has-[form[data-writing=true]]:h-lvh has-[form[data-writing=true]]:bg-background motion-safe:open:animate-in motion-safe:open:duration-200 motion-safe:open:fade-in motion-safe:open:slide-in-from-bottom-4"
      >
        {form.active && (
          <MobileDrawer form={form} close={() => drawer.current?.close()} />
        )}
      </dialog>
    </nav>
  )
}
