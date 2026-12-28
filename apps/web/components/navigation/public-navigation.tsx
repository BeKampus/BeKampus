"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useSyncExternalStore, type ReactNode } from "react"
import { feedMode, type Search, type Topic } from "@/lib/public-search"
import { DesktopNavigation } from "./desktop/desktop-navigation"
import { MobileNavigation } from "./mobile/mobile-navigation"
import { TopicStrip } from "./shared/topic-strip"
import { useSearchForm, type SearchForm } from "./search/use-search-form"

export function FeedNavigation() {
  const mode = feedMode(usePathname())
  const form = useSearchForm(mode)
  return <PublicNavigation form={form} />
}

export function ResultsNavigation({
  search,
  topics,
  sharedPlace,
}: {
  search: Search
  topics: Topic[] | null
  sharedPlace: boolean
}) {
  const form = useSearchForm(search.mode, search, sharedPlace)
  return (
    <PublicNavigation form={form}>
      {topics ? (
        <TopicStrip topics={topics} search={search} />
      ) : (
        <p
          role="status"
          className="px-5 py-3 text-center text-sm text-muted-foreground"
        >
          No se pudieron cargar las categorías.
        </p>
      )}
    </PublicNavigation>
  )
}

const desktopQuery = "(min-width: 48rem)"

function PublicNavigation({
  form,
  children,
}: {
  form: SearchForm
  children?: ReactNode
}) {
  // Native fragment navigation moves keyboard focus to the feed as well as scrolling.
  const SkipLink = form.results ? Link : "a"
  const { setPanel, restore } = form
  const watchWidth = useCallback(
    (notify: () => void) => {
      const breakpoint = window.matchMedia(desktopQuery)
      const onChange = () => {
        setPanel(null)
        restore()
        notify()
      }
      breakpoint.addEventListener("change", onChange)
      return () => breakpoint.removeEventListener("change", onChange)
    },
    [setPanel, restore]
  )
  const desktop = useSyncExternalStore(
    watchWidth,
    () => window.matchMedia(desktopQuery).matches,
    () => null
  )
  return (
    <header className="relative z-30 text-foreground [&_button:enabled]:cursor-pointer [&_button:enabled]:touch-manipulation [&_button:not([data-segment]):focus-visible]:outline-2 [&_button:not([data-segment]):focus-visible]:-outline-offset-2 [&_button:not([data-segment]):focus-visible]:outline-brand-strong">
      <SkipLink
        href="#content"
        className="sr-only z-50 rounded-full bg-background px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </SkipLink>
      {/* Render both layouts during SSR; CSS selects the visible one until hydration. */}
      {desktop !== false && (
        <DesktopNavigation form={form}>{children}</DesktopNavigation>
      )}
      {desktop !== true && (
        <MobileNavigation form={form}>{children}</MobileNavigation>
      )}
    </header>
  )
}
