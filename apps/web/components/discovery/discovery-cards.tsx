import type { ReactNode } from "react"
import { MapPin, UsersRound, Video } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { kinds, timeZone } from "@/lib/public-search"
import { Thumbnail } from "./thumbnail"

type EventCardData = {
  starts_at: string
  location: string | null
  format: "in_person" | "online" | "hybrid"
  community_campuses: { campuses: { name: string } | null } | null
  cover_url: string | null
  attendance_mode: keyof typeof attendance
  title: string
  communities: { name: string }
}

type CommunityCardData = {
  community_campuses: { campuses: { name: string } | null }[]
  banner_url: string | null
  name: string
  kind: keyof typeof kinds
}

const attendance = {
  open_entry: "Entrada libre",
  in_app: "Con inscripción",
  external: "Formulario externo",
}

const day = new Intl.DateTimeFormat("es-CO", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone,
})
const time = new Intl.DateTimeFormat("es-CO", { timeStyle: "short", timeZone })

export function Cover({ src, label }: { src: string | null; label?: string }) {
  return (
    <div className="relative aspect-8/5 overflow-hidden rounded-3xl bg-muted">
      <Thumbnail src={src} />
      {label && (
        <Badge className="absolute top-3 left-3" variant="cover">
          {label}
        </Badge>
      )}
    </div>
  )
}

function DiscoveryCard({
  cover,
  badge,
  children,
}: {
  cover: string | null
  badge?: string
  children: ReactNode
}) {
  return (
    <article className="flex flex-col gap-3 wrap-anywhere">
      <Cover src={cover} label={badge} />
      <div className="flex flex-col gap-1 px-1">{children}</div>
    </article>
  )
}

function Metadata({
  children,
  icon: Icon,
}: {
  children: ReactNode
  icon: typeof MapPin
}) {
  return (
    <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
      <Icon aria-hidden size={15} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

export function EventCard({ event }: { event: EventCardData }) {
  const start = new Date(event.starts_at)
  const campus = event.community_campuses?.campuses?.name
  const place = [
    event.location,
    campus && `Sede ${campus}`,
    event.format === "hybrid" && "Híbrido",
  ]
    .filter(Boolean)
    .join(" · ")
  return (
    <DiscoveryCard
      cover={event.cover_url}
      badge={attendance[event.attendance_mode]}
    >
      <time
        dateTime={event.starts_at}
        className="text-sm font-bold text-brand-strong first-letter:uppercase"
      >
        {day.format(start)} · {time.format(start)}
      </time>
      <h3 className="mb-0.5 text-lg leading-tight font-black text-pretty">
        {event.title}
      </h3>
      {event.format === "online" ? (
        <Metadata icon={Video}>En línea</Metadata>
      ) : (
        <Metadata icon={MapPin}>{place}</Metadata>
      )}
      <Metadata icon={UsersRound}>{event.communities.name}</Metadata>
    </DiscoveryCard>
  )
}

export function CommunityCard({ community }: { community: CommunityCardData }) {
  const campuses = community.community_campuses
    .map(({ campuses }) => campuses?.name)
    .filter(Boolean)
  return (
    <DiscoveryCard cover={community.banner_url}>
      <h3 className="text-lg leading-tight font-black text-pretty">
        {community.name}
      </h3>
      <p className="text-sm">{kinds[community.kind]}</p>
      {campuses.length > 0 && (
        <Metadata icon={MapPin}>
          {campuses.length > 1 ? "Sedes" : "Sede"}{" "}
          {campuses.slice(0, 2).join(campuses.length > 2 ? ", " : " y ")}
          {campuses.length > 2 && " y más"}
        </Metadata>
      )}
    </DiscoveryCard>
  )
}
