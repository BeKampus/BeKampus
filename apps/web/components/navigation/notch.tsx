import { cn } from "@workspace/ui/lib/utils"

export function Notch({ inverted = false }: { inverted?: boolean }) {
  return [false, true].map((right) => (
    <svg
      key={String(right)}
      aria-hidden
      width="27"
      height="44"
      viewBox="0 0 27 44"
      className={cn(
        "pointer-events-none absolute fill-background",
        inverted
          ? "bottom-[env(safe-area-inset-bottom)] -scale-y-100"
          : "top-0",
        right ? "-right-6.5 -scale-x-100" : "-left-6.5"
      )}
    >
      <path d="M27 44C26 29 16 16 0 16V0H27Z" />
    </svg>
  ))
}
