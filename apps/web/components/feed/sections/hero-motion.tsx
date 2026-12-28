"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export function HeroMotion({
  children,
  className,
}: {
  children: ReactNode
  className: string
}) {
  const hero = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const element = hero.current
    if (!element) return

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce), (update: slow)"
    )
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData
    function updatePreference() {
      element?.toggleAttribute(
        "data-motion-ready",
        !reducedMotion.matches && !saveData
      )
    }

    updatePreference()
    reducedMotion.addEventListener("change", updatePreference)
    return () => reducedMotion.removeEventListener("change", updatePreference)
  }, [])

  useEffect(() => {
    const element = hero.current
    if (!element || paused) return

    let visible = false
    let frame: number | undefined

    function updateDepth() {
      frame = undefined
      if (!element?.hasAttribute("data-motion-ready")) return

      const bounds = element.getBoundingClientRect()
      const scroll = Math.min(1, Math.max(0, -bounds.top / bounds.height))

      element.style.setProperty("--hero-scroll", `${scroll * 14}px`)
    }

    function requestDepth() {
      if (
        visible &&
        frame === undefined &&
        element?.hasAttribute("data-motion-ready")
      ) {
        frame = requestAnimationFrame(updateDepth)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      element.toggleAttribute("data-motion-outside", !visible)
      requestDepth()
    })
    observer.observe(element)

    window.addEventListener("scroll", requestDepth, { passive: true })
    window.addEventListener("resize", requestDepth)

    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", requestDepth)
      window.removeEventListener("resize", requestDepth)
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [paused])

  const motionLabel = paused ? "Reanudar animación" : "Pausar animación"

  return (
    <div
      ref={hero}
      className={cn(
        className,
        "group/hero [--hero-scroll:0px] data-motion-outside:[&_*]:[animation-play-state:paused]! data-motion-paused:[&_*]:[animation-play-state:paused]!"
      )}
      data-motion-paused={paused || undefined}
    >
      {children}
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        className="absolute right-2.5 bottom-2.5 hidden touch-manipulation rounded-full transition-colors group-data-motion-ready/hero:inline-flex xl:top-4 xl:right-4 xl:bottom-auto"
        aria-label={motionLabel}
        title={motionLabel}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </Button>
    </div>
  )
}
