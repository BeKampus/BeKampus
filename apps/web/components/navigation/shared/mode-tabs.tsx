import Link, { useLinkStatus } from "next/link"
import { useEffect, useLayoutEffect, useRef } from "react"
import type { AnimationItem, LottiePlayer } from "lottie-web"
import { cn } from "@workspace/ui/lib/utils"
import { feedPaths, modes, type Mode, type Scope } from "@/lib/public-search"

function getPlayer(player: LottiePlayer | { default: LottiePlayer }) {
  return "default" in player ? player.default : player
}

export function ModeIcon({
  mode,
  selected = false,
  className,
}: {
  mode: Mode
  selected?: boolean
  className?: string
}) {
  const container = useRef<HTMLSpanElement>(null)
  const animation = useRef<AnimationItem | null>(null)

  useEffect(() => {
    const target = container.current!
    let disposed = false
    void import("lottie-web/build/player/lottie_light.js").then(
      ({ default: player }) => {
        if (disposed) return
        const item = getPlayer(player).loadAnimation({
          container: target,
          renderer: "svg",
          path: `/navigation/${mode}.json`,
          loop: false,
          autoplay: false,
        })
        item.setSpeed(1.8)
        item.addEventListener("DOMLoaded", () =>
          item.goToAndStop(item.totalFrames - 1, true)
        )
        animation.current = item
      }
    )
    return () => {
      disposed = true
      animation.current?.destroy()
      animation.current = null
    }
  }, [mode])

  useEffect(() => {
    if (
      selected &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      animation.current?.goToAndPlay(mode === "all" ? 0 : 32, true)
    }
  }, [selected, mode])

  return (
    <span
      ref={container}
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform empty:rounded-full empty:bg-muted motion-safe:group-hover:scale-110 motion-safe:empty:animate-pulse motion-reduce:transition-none",
        className
      )}
    />
  )
}

function PendingTab() {
  const { pending } = useLinkStatus()
  return pending ? (
    <span
      role="status"
      className="absolute -inset-x-2 inset-y-0 rounded-xl bg-brand/10 motion-safe:animate-pulse"
    >
      <span className="sr-only">Cargando…</span>
    </span>
  ) : null
}

type ModeTabsProps = {
  mode: Mode
  onChange?: (mode: Scope) => void
  onSlideEnd?: () => void
}

export function ModeTabs({ mode, onChange, onSlideEnd }: ModeTabsProps) {
  const underline = useRef<HTMLSpanElement>(null)
  const previous = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const line = underline.current
    const tab = line?.parentElement
    const from = previous.current
    if (!line || !tab) return
    previous.current = tab
    if (!from || from === tab) return

    // Anchor the line to its destination so it follows resizing without JS.
    if (
      !from.offsetWidth ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      onSlideEnd?.()
      return
    }
    const start = from.getBoundingClientRect()
    const end = tab.getBoundingClientRect()
    const slide = line.animate(
      [
        {
          transform: `translateX(${start.left - end.left}px) scaleX(${start.width / end.width})`,
        },
        { transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(.25,.65,.3,1)" }
    )
    if (onSlideEnd) slide.onfinish = onSlideEnd
    return () => slide.cancel()
  }, [mode, onSlideEnd])

  const links = !onChange
  return (
    <div
      role="group"
      aria-label={links ? "Explorar" : "Buscar en"}
      className={cn(
        "flex items-center justify-evenly md:gap-3 lg:gap-7",
        links
          ? "max-md:grid max-md:grid-cols-3 max-md:justify-items-center max-md:px-2"
          : "gap-1"
      )}
    >
      {(Object.keys(modes) as Mode[]).map((key) => {
        const selected = mode === key
        const className = cn(
          "group relative flex shrink-0 items-center rounded-lg text-[13px] transition-colors before:absolute before:-inset-x-2 before:inset-y-0 before:rounded-xl before:bg-foreground/10 before:opacity-0 hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-strong active:before:opacity-100 active:before:duration-0 motion-safe:before:transition-opacity motion-safe:before:duration-300 md:gap-1.5 md:pr-2 md:pb-1 md:text-base md:font-bold lg:pr-3",
          selected ? "font-bold text-foreground" : "text-muted-foreground",
          links
            ? "max-md:flex-col max-md:pb-2 max-md:text-sm max-[23rem]:text-xs"
            : "max-md:pb-2 max-md:portrait:flex-col max-md:landscape:gap-1"
        )
        const content = (
          <>
            <ModeIcon
              mode={key}
              selected={selected}
              className={cn(
                links
                  ? "size-11 overflow-hidden motion-safe:transition-[height,opacity] motion-safe:duration-200 max-md:group-data-[collapsed=true]/feed:h-0 max-md:group-data-[collapsed=true]/feed:opacity-0"
                  : "size-10 max-md:landscape:size-7",
                "md:size-10 lg:size-14"
              )}
            />
            {modes[key]}
            {selected && (
              <span
                ref={underline}
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.75 origin-left rounded-full bg-foreground"
              />
            )}
          </>
        )
        if (links)
          return (
            <Link
              key={key}
              data-feed-tab=""
              href={feedPaths[key]}
              aria-current={selected ? "page" : undefined}
              className={className}
            >
              {content}
              <PendingTab />
            </Link>
          )
        if (key === "all") return null
        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            className={className}
            onClick={() => onChange(key)}
          >
            {content}
          </button>
        )
      })}
    </div>
  )
}
