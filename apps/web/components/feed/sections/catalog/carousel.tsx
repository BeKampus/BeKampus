"use client"

import { useRef, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useScrollEdges } from "@/hooks/use-scroll-edges"

type Props = { title: string; children: ReactNode[] }

export function Carousel({ title, children }: Props) {
  if (children.length === 1) {
    return (
      <ul
        aria-label={title}
        className="sm:[&_article]:grid sm:[&_article]:grid-cols-2 sm:[&_article]:items-center"
      >
        {children}
      </ul>
    )
  }
  return <ScrollableRow title={title}>{children}</ScrollableRow>
}

function ScrollableRow({ title, children }: Props) {
  const list = useRef<HTMLUListElement>(null)
  const edges = useScrollEdges(list, children.length)

  function control(back: boolean) {
    const Icon = back ? ChevronLeft : ChevronRight
    return (
      <button
        type="button"
        disabled={back ? edges.start : edges.end}
        aria-label={`${back ? "Anteriores" : "Siguientes"} · ${title}`}
        onClick={() => {
          const rail = list.current!
          const gap = parseFloat(getComputedStyle(rail).columnGap)
          rail.scrollBy({ left: (rail.clientWidth + gap) * (back ? -1 : 1) })
        }}
        className={cn(
          "absolute top-1/3 z-10 hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-background text-foreground shadow-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong disabled:invisible sm:grid",
          back ? "-left-4" : "-right-4"
        )}
      >
        <Icon size={21} aria-hidden />
      </button>
    )
  }

  return (
    <div className="relative min-w-0">
      {control(true)}
      <ul
        ref={list}
        aria-label={title}
        className="feed-card-row focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-strong"
      >
        {children}
      </ul>
      {control(false)}
    </div>
  )
}
