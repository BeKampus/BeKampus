import { cn } from "@workspace/ui/lib/utils"

const campus = "bg-[url('/feed/campus-stickers.webp')] bg-size-[300%_200%]"
const discovery =
  "bg-[url('/feed/discovery-stickers.webp')] bg-size-[400%_200%]"

const stickers = {
  friends: [campus, "bg-top-left"],
  calendar: [campus, "bg-top"],
  tickets: [campus, "bg-top-right"],
  map: [campus, "bg-bottom-left"],
  organizer: [
    campus,
    "bg-bottom [clip-path:polygon(0_0,100%_0,100%_55%,96%_55%,96%_100%,0_100%)]",
  ],
  musician: [campus, "bg-bottom-right"],
  fan: [discovery, "bg-top-left"],
  singer: [discovery, "bg-position-[33.333%_0]"],
  artist: [discovery, "bg-position-[66.667%_0]"],
  maker: [discovery, "bg-top-right"],
  explore: [discovery, "bg-bottom-left"],
  connect: [discovery, "bg-position-[33.333%_100%]"],
  signup: [discovery, "bg-position-[66.667%_100%]"],
  meet: [discovery, "bg-bottom-right"],
}

export function CampusSticker({
  name,
  className,
}: {
  name: keyof typeof stickers
  className: string
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none drop-shadow-[0_9px_5px_rgba(40,25,50,0.14)]",
        className
      )}
    >
      <div className={cn("aspect-square bg-no-repeat", stickers[name])} />
    </div>
  )
}
