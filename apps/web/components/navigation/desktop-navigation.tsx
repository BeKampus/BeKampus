import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { CircleUserRound } from "lucide-react"

import { NavigationMenu } from "./navigation-menu"
import { cn } from "@workspace/ui/lib/utils"
import { feedPaths, type Field } from "@/lib/public-search"
import { ModeTabs } from "./mode-tabs"
import { DesktopSearch } from "./desktop-search"
import type { SearchForm } from "./use-search-form"
import { useDesktopScroll } from "./use-desktop-scroll"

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
        className="hidden h-auto w-full lg:block dark:lg:hidden"
      />
      <Image
        src="/navigation/bekampus-dark.webp"
        unoptimized
        alt="BeKampus"
        width={180}
        height={52}
        fetchPriority="high"
        className="hidden h-auto w-full dark:lg:block"
      />
    </Link>
  )
}

function Notch() {
  return [false, true].map((right) => (
    <svg
      key={String(right)}
      aria-hidden
      width="27"
      height="44"
      viewBox="0 0 27 44"
      className={cn(
        "absolute top-0 fill-background",
        right ? "-right-6.5 -scale-x-100" : "-left-6.5"
      )}
    >
      <path d="M27 44C26 29 16 16 0 16V0H27Z" />
    </svg>
  ))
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
  const { active, setPanel, results, restore } = form
  const nav = useRef<HTMLElement>(null)
  const collapse = useCallback(() => {
    setPanel(null)
    restore()
  }, [setPanel, restore])
  const scrolled = useDesktopScroll(results, editing, collapse)
  const expanded = editing || (results && !scrolled)
  const notched = !expanded && !results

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
            setEditing(false)
            window.scrollTo(0, 0)
          }
          if (active && !bar.current?.contains(event.target as Node))
            setPanel(null)
        }}
        className={cn(
          "fixed inset-x-0 top-0 mx-auto hidden w-full bg-background before:fixed before:inset-x-0 before:top-0 before:h-4 before:bg-background motion-safe:transition-[max-width,border-radius] motion-safe:duration-300 motion-safe:ease-out md:block",
          notched
            ? "max-w-[min(46rem,100%-8rem)] rounded-b-3xl lg:max-w-4xl xl:max-w-5xl"
            : "max-w-full border-b",
          scrolled && "shadow-sm"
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
              <ModeTabs mode={form.current} />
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
