import { useEffect, useState, type RefObject } from "react"

export function useScrollEdges(
  ref: RefObject<HTMLElement | null>,
  itemCount: number
) {
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const rail = ref.current
    if (!rail) return

    const sync = () => {
      const start = rail.scrollLeft < 1
      const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1
      setEdges((previous) =>
        previous.start === start && previous.end === end
          ? previous
          : { start, end }
      )
    }

    sync()
    const resize = new ResizeObserver(sync)
    resize.observe(rail)
    rail.addEventListener("scroll", sync, { passive: true })
    return () => {
      rail.removeEventListener("scroll", sync)
      resize.disconnect()
    }
  }, [ref, itemCount])

  return edges
}
