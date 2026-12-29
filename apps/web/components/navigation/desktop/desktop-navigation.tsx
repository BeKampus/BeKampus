import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { CircleUserRound } from "lucide-react"

import { NavigationMenu } from "./navigation-menu"
import { cn } from "@workspace/ui/lib/utils"
import { feedPaths, type Field } from "@/lib/public-search"
import { Notch } from "../shared/notch"
import { ModeTabs } from "../shared/mode-tabs"
import { DesktopSearch } from "./desktop-search"
import type { SearchForm } from "../search/use-search-form"

function Logo() {
  return (
    <Link
      href={feedPaths.all}
      aria-label="BeKampus, inicio"
      className="w-12 shrink-0 justify-self-start rounded-xl focus-visible:outline-2 focus-visible:outline-brand-strong lg:w-45"
    >
      <Image
        src="/navigation/logo.webp"
        unoptimized
        alt="BeKampus"
        width={48}
        height={48}
        fetchPriority="high"
        className="lg:hidden"
      />
      <Image
        src="/navigation/bekampus.webp"
        unoptimized
        alt="BeKampus"
        width={180}
        height={52}
        fetchPriority="high"
        className="hidden h-auto w-full lg:block"
      />
    </Link>
  )
}

export function DesktopNavigation({
  form,
  children,
}: {
  form: SearchForm
  children?: ReactNode
}) {
  const bar = useRef<HTMLFormElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const [editing, setEditing] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { active, setPanel, results, restore } = form
  const nav = useRef<HTMLElement>(null)
  const finishTabChange = useCallback(() => setEditing(false), [])
  const expanded = editing || (results && !scrolled)
  const notched = !expanded && !results

  useEffect(() => {
    function trackScroll() {
      const compact = window.scrollY > (results ? 88 : 0)
      if (results && compact && !scrolled && !editing) {
        setPanel(null)
        restore()
      }
      setScrolled(compact)
    }
    trackScroll()
    window.addEventListener("scroll", trackScroll, { passive: true })
    return () => window.removeEventListener("scroll", trackScroll)
  }, [editing, restore, results, scrolled, setPanel])

  const dismiss = useCallback(() => {
    setPanel(null)
    setEditing(false)
    restore()
    requestAnimationFrame(() => {
      const target =
        results && !scrolled
          ? bar.current?.querySelector<HTMLButtonElement>(
              "button[aria-expanded]"
            )
          : trigger.current
      target?.focus({ preventScroll: true })
    })
  }, [setPanel, results, scrolled, restore])

  useEffect(() => {
    if (!editing && !active) return
    const outside = (event: PointerEvent) => {
      if (!editing && !nav.current?.contains(event.target as Node)) {
        setPanel(null)
        restore()
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss()
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", outside)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", outside)
    }
  }, [dismiss, editing, active, setPanel, restore])

  useEffect(() => {
    if (active)
      bar.current
        ?.querySelector<HTMLElement>("input,button[aria-expanded=true]")
        ?.focus({ preventScroll: true })
  }, [active])

  function expand(id: Field, button: HTMLButtonElement) {
    trigger.current = button
    if (results) restore()
    setEditing(true)
    setPanel(id)
  }

  return (
    <>
      <div
        aria-hidden
        onClick={dismiss}
        className={cn(
          "fixed inset-0 hidden bg-black/25 transition-opacity duration-300 motion-reduce:transition-none md:block",
          !editing && "pointer-events-none opacity-0"
        )}
      />
      <nav
        ref={nav}
        aria-label="Navegación principal"
        onClickCapture={(event) => {
          if (
            !results &&
            (event.target as Element).closest("a[href]") &&
            !event.metaKey &&
            !event.ctrlKey &&
            !event.shiftKey
          ) {
            // Changing tabs navigates immediately. Keep the bar open for the underline.
            if (
              !(event.target as Element).closest(
                "a[data-feed-tab]:not([aria-current])"
              )
            ) {
              setEditing(false)
            }
            window.scrollTo({ top: 0, behavior: "instant" })
          }
          if (active && !bar.current?.contains(event.target as Node))
            setPanel(null)
        }}
        className={cn(
          "fixed inset-x-0 top-0 mx-auto hidden w-full bg-background before:fixed before:inset-x-0 before:top-0 before:h-4 before:bg-background motion-safe:transition-[max-width,border-radius] motion-safe:duration-300 motion-safe:ease-out md:block",
          notched
            ? "max-w-[min(46rem,100%-8rem)] rounded-b-3xl lg:max-w-4xl xl:max-w-5xl"
            : "max-w-full border-b",
          scrolled && (results ? "shadow-sm" : "shadow-search")
        )}
      >
        {!results && <Notch />}
        <div
          className={cn(
            "grid h-20 grid-cols-[1fr_auto_1fr] items-center motion-safe:transition-[padding,margin] motion-safe:duration-300 motion-safe:ease-out",
            expanded && "mb-25",
            notched ? "px-5 lg:px-6" : "px-5 lg:px-14"
          )}
        >
          <Logo />
          <div
            inert={!expanded}
            className={cn(
              "col-start-2 motion-safe:transition-[translate,opacity]",
              expanded
                ? "motion-safe:delay-100 motion-safe:duration-200"
                : "pointer-events-none -translate-y-3 opacity-0 motion-safe:duration-100"
            )}
          >
            {results ? (
              <ModeTabs mode={form.scope} onChange={form.setPendingMode} />
            ) : (
              <ModeTabs
                mode={form.current}
                onSlideEnd={editing && !active ? finishTabChange : undefined}
              />
            )}
          </div>
          <div className="col-start-3 flex gap-3 justify-self-end [&_button]:grid [&_button]:size-10 [&_button]:place-items-center [&_button]:rounded-full [&_button]:bg-muted [&_button]:transition-colors [&_button:hover]:bg-track">
            <button type="button" disabled aria-label="Perfil">
              <CircleUserRound size={21} aria-hidden />
            </button>
            <NavigationMenu />
          </div>
        </div>
        <DesktopSearch
          form={form}
          bar={bar}
          expanded={expanded}
          expand={expand}
          onSubmit={() => setEditing(false)}
        />
        {children}
      </nav>
    </>
  )
}
