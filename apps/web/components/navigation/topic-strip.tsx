import Link from "next/link"
import { searchPath, type Search, type Topic } from "@/lib/public-search"
import { useRef, useState, useEffect } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Drama,
  HeartPulse,
  Laptop,
  Sparkles,
  Volleyball,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

const topicStyles: Record<string, [LucideIcon, string]> = {
  deportes: [Volleyball, "rounded-full bg-orange-300"],
  tecnologia: [Laptop, "fill-sky-300"],
  cultura: [Drama, "fill-red-300"],
  bienestar: [HeartPulse, "fill-rose-300"],
}

export function TopicStrip({
  topics,
  search,
}: {
  topics: Topic[]
  search: Search
}) {
  const options = [{ name: "Todos", slug: undefined }, ...topics]
  const rail = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const node = rail.current!
    function syncEdges() {
      const start = node.scrollLeft < 1
      const end = node.scrollLeft + node.clientWidth >= node.scrollWidth - 1
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end }
      )
    }
    syncEdges()
    const resize = new ResizeObserver(syncEdges)
    resize.observe(node)
    node.addEventListener("scroll", syncEdges, { passive: true })
    return () => {
      node.removeEventListener("scroll", syncEdges)
      resize.disconnect()
    }
  }, [])

  useEffect(() => {
    const node = rail.current
    const selected = node?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!node || !selected) return
    const bounds = node.getBoundingClientRect()
    const item = selected.getBoundingClientRect()
    if (item.left < bounds.left || item.right > bounds.right) {
      node.scrollBy({ left: item.left - bounds.left })
    }
  }, [search.topic])

  function arrow(back: boolean) {
    if (edges.start && edges.end) return null
    const Icon = back ? ArrowLeft : ArrowRight
    return (
      <button
        type="button"
        disabled={back ? edges.start : edges.end}
        className="hidden size-10 shrink-0 place-items-center rounded-full bg-foreground text-background hover:opacity-85 disabled:opacity-20 md:grid"
        onClick={() =>
          rail.current?.scrollBy({
            left: rail.current.clientWidth * (back ? -0.8 : 0.8),
          })
        }
        aria-label={back ? "Categorías anteriores" : "Más categorías"}
      >
        <Icon size={18} aria-hidden />
      </button>
    )
  }

  return (
    <div className="mx-auto flex max-w-7xl items-center gap-3 md:px-6">
      {arrow(true)}
      <div
        role="group"
        aria-label="Categorías"
        ref={rail}
        className="flex min-w-0 flex-1 snap-x scroll-px-5 gap-2.5 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:none] motion-safe:scroll-smooth md:scroll-px-2 md:justify-evenly md:gap-0 md:px-2 md:pt-0 md:pb-0"
      >
        {options.map(({ name, slug }) => {
          const [Icon, color] = (slug && topicStyles[slug]) || [
            Sparkles,
            "fill-amber-300",
          ]
          return (
            <Link
              key={slug ?? ""}
              href={searchPath({ ...search, topic: slug })}
              scroll={false}
              prefetch={false}
              aria-current={slug === search.topic ? "true" : undefined}
              className="flex h-10 shrink-0 snap-start items-center gap-1.5 rounded-full bg-background px-3 text-sm whitespace-nowrap shadow-topic transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-strong aria-[current=true]:bg-muted aria-[current=true]:shadow-inner min-[900px]:basis-1/6 md:h-[72px] md:basis-1/5 md:flex-col md:justify-center md:rounded-none md:border-b-2 md:border-transparent md:p-0 md:text-[13px] md:font-bold md:text-muted-foreground md:shadow-none md:aria-[current=true]:border-foreground md:aria-[current=true]:bg-transparent md:aria-[current=true]:text-foreground md:aria-[current=true]:shadow-none lg:basis-1/8 xl:basis-1/9"
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-5 -rotate-6 stroke-foreground md:size-6",
                  color
                )}
                strokeWidth={1.5}
              />
              {name}
            </Link>
          )
        })}
      </div>
      {arrow(false)}
    </div>
  )
}
