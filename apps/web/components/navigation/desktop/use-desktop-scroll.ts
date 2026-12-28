import { useEffect, useState } from "react"

export function useDesktopScroll(
  results: boolean,
  editing: boolean,
  onCollapse: () => void
) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function onScroll() {
      const compact = window.scrollY > (results ? 88 : 0)
      if (results && compact && !scrolled && !editing) onCollapse()
      setScrolled(compact)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [results, scrolled, editing, onCollapse])

  return scrolled
}
