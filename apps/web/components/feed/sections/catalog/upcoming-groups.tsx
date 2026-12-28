import { upcomingMeetings } from "@/lib/feed"
import { timeZone } from "@/lib/public-search"
import type { createPublicClient } from "@/lib/supabase/server"
import { Cover } from "@/components/discovery/discovery-cards"
import { Carousel } from "./carousel"
import { FeedNotice, FeedSection } from "../feed-section"

const meetingDate = new Intl.DateTimeFormat("es-CO", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone,
})

export async function UpcomingGroups({
  client,
  now,
}: {
  client: ReturnType<typeof createPublicClient>
  now: Date
}) {
  const { data, error } = await upcomingMeetings(client, now)
  if (error)
    return <FeedNotice error message="No pudimos cargar los encuentros." />
  const seen = new Set<number>()
  const meetings = data
    .filter(({ community_id }) => {
      if (seen.has(community_id)) return false
      seen.add(community_id)
      return true
    })
    .slice(0, 8)
  if (!meetings.length) return null
  const title = "Grupos con próximos encuentros"
  return (
    <FeedSection compact id="meetings" title={title}>
      <Carousel title={title}>
        {meetings.map((meeting) => (
          <li key={meeting.community_id}>
            <article className="flex flex-col gap-2.5">
              <Cover
                src={meeting.communities.banner_url ?? meeting.cover_url}
              />
              <div className="flex flex-col gap-1">
                <h3 className="text-lg leading-tight font-black text-pretty wrap-anywhere">
                  {meeting.communities.name}
                </h3>
                <time
                  dateTime={meeting.starts_at}
                  className="text-sm font-bold text-brand-strong first-letter:uppercase"
                >
                  {meetingDate.format(new Date(meeting.starts_at))}
                </time>
                <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                  {meeting.title}
                </p>
              </div>
            </article>
          </li>
        ))}
      </Carousel>
    </FeedSection>
  )
}
