import { Suspense, type ReactNode } from "react"
import { feedCommunities, feedEvents } from "@/lib/feed"
import { searchPath, shiftDate } from "@/lib/public-search"
import type { createPublicClient } from "@/lib/supabase/server"
import {
  CommunityCard,
  EventCard,
} from "@/components/discovery/discovery-cards"
import { FeedLoading, FeedNotice, FeedSection } from "../feed-section"
import { Carousel } from "./carousel"
import type { Collection } from "./collections"

type Props = Collection & {
  client: ReturnType<typeof createPublicClient>
  now: Date
  topicIds?: number[]
}

export function CatalogRow(props: Props) {
  const content = (
    <Suspense
      fallback={props.optional ? null : <FeedLoading title={props.title} />}
    >
      <Results {...props} />
    </Suspense>
  )
  return props.optional ? (
    content
  ) : (
    <CatalogSection row={props}>{content}</CatalogSection>
  )
}

async function cards({ client, now, search, topicIds }: Props) {
  const { place, from, to, kind } = search
  const scope = topicIds
    ? { topicIds }
    : place
      ? { institution: place }
      : undefined
  if (search.mode === "communities") {
    const { data, error } = await feedCommunities(client, 8, kind, scope)
    return {
      error,
      items: data?.map((community) => (
        <li key={community.slug}>
          <CommunityCard community={community} />
        </li>
      )),
    }
  }

  // Include the entire last day in Bogotá, up to the following midnight.
  const range =
    from && to
      ? {
          start: from + "T00:00:00-05:00",
          end: shiftDate(to, 1) + "T00:00:00-05:00",
        }
      : undefined
  const { data, error } = await feedEvents(client, 8, now, range, scope)
  return {
    error,
    items: data?.map((event) => (
      <li key={event.id}>
        <EventCard event={event} />
      </li>
    )),
  }
}

async function Results(props: Props) {
  const { id, title, search, optional } = props
  const { items, error } = await cards(props)
  if (optional && !error && !items?.length) return null

  const emptyMessage =
    search.mode === "communities"
      ? "Aún no hay comunidades publicadas."
      : search.from
        ? "Aún no hay eventos para estas fechas."
        : "Aún no hay eventos programados."

  const content = items?.length ? (
    <Carousel title={title}>{items}</Carousel>
  ) : (
    <FeedNotice
      error={!!error}
      message={emptyMessage}
      action={
        id === "today" && (
          <a
            href="#events"
            className="inline-flex min-h-11 items-center font-bold text-brand-strong underline underline-offset-4"
          >
            Ver los siguientes días
          </a>
        )
      }
    />
  )
  return optional ? (
    <CatalogSection row={props}>{content}</CatalogSection>
  ) : (
    content
  )
}

function CatalogSection({
  row: { id, title, search },
  children,
}: {
  row: Collection
  children: ReactNode
}) {
  return (
    <FeedSection compact id={id} title={title} href={searchPath(search)}>
      {children}
    </FeedSection>
  )
}
