import type { ReactNode } from "react"
import { feedCommunities, feedEvents } from "@/lib/feed"
import { searchPath, shiftDate, type Search } from "@/lib/public-search"
import type { createPublicClient } from "@/lib/supabase/server"
import { CommunityCard, EventCard } from "@/components/discovery/discovery-cards"
import { cardRow, FeedNotice, FeedSection } from "./feed-section"

type CatalogRowProps = {
  client: ReturnType<typeof createPublicClient>
  id: string
  title: string
  search: Search
  optional?: boolean
}

export async function EventRow({
  client,
  now,
  limit,
  ...props
}: CatalogRowProps & { now: Date; limit: number }) {
  const { from, to } = props.search
  // Bogotá is UTC−05:00. The day after the last selected date is excluded.
  const range =
    from && to
      ? {
          start: from + "T00:00:00-05:00",
          end: shiftDate(to, 1) + "T00:00:00-05:00",
        }
      : undefined
  const { data, error } = await feedEvents(client, limit, now, range)
  const items = data?.map((event) => (
    <li key={event.id}>
      <EventCard event={event} />
    </li>
  ))
  return (
    <CatalogRow
      {...props}
      error={!!error}
      emptyMessage="Aún no hay eventos programados."
      items={items}
    />
  )
}

export async function CommunityRow({
  client,
  limit,
  ...props
}: CatalogRowProps & { limit: number }) {
  const { data, error } = await feedCommunities(
    client,
    limit,
    props.search.kind
  )
  const items = data?.map((community) => (
    <li key={community.slug}>
      <CommunityCard community={community} />
    </li>
  ))
  return (
    <CatalogRow
      {...props}
      error={!!error}
      emptyMessage="Aún no hay comunidades publicadas."
      items={items}
    />
  )
}

function CatalogRow({
  id,
  title,
  search,
  optional,
  error,
  emptyMessage,
  items,
}: Omit<CatalogRowProps, "client"> & {
  error: boolean
  emptyMessage: string
  items?: ReactNode[]
}) {
  if (optional && !error && !items?.length) return null

  return (
    <FeedSection id={id} title={title} href={searchPath(search)}>
      {items?.length ? (
        <ul className={cardRow(items.length > 1)}>{items}</ul>
      ) : (
        <FeedNotice error={error} message={emptyMessage} />
      )}
    </FeedSection>
  )
}
