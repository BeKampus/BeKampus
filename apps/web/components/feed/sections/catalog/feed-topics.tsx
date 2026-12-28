import { Suspense } from "react"
import Image from "next/image"
import { FeedLink } from "@/components/feed/feed-link"
import { ArrowUpRight } from "lucide-react"
import { feedTopics } from "@/lib/feed"
import { searchPath, type Mode, type Topic } from "@/lib/public-search"
import type { createPublicClient } from "@/lib/supabase/server"
import { CatalogRow } from "./catalog-rows"
import { FeedLoading, FeedNotice, FeedSection } from "../feed-section"

const topicsBySlug = new Map([
  [
    "bienestar",
    {
      image: "/feed/wellness.webp",
      plan: "Relajarte",
      events: "Planes de bienestar",
      communities: "Grupos de bienestar",
    },
  ],
  [
    "cultura",
    {
      image: "/feed/culture.webp",
      plan: "Vivir el arte",
      events: "Arte y cultura en el campus",
      communities: "Colectivos de arte y cultura",
    },
  ],
  [
    "deportes",
    {
      image: "/feed/sports.webp",
      plan: "Moverte",
      events: "Deporte y actividad física",
      communities: "Grupos deportivos",
    },
  ],
  [
    "tecnologia",
    {
      image: "/feed/technology.webp",
      plan: "Innovar",
      events: "Encuentros de tecnología",
      communities: "Comunidades de tecnología",
    },
  ],
])

const topicTitles = {
  all: "Explora por tema",
  events: "Explora por plan",
  communities: "Encuentra tu grupo por tema",
}

type Props = {
  client: ReturnType<typeof createPublicClient>
  now: Date
  mode: Mode
}

export function FeedTopics(props: Props) {
  return (
    <Suspense fallback={<FeedLoading title="temas" topics />}>
      <TopicCollections {...props} />
    </Suspense>
  )
}

async function TopicCollections({ client, mode, now }: Props) {
  const { data, error } = await feedTopics(client)
  return (
    <>
      <div id="topics" tabIndex={-1} className="scroll-mt-44 md:scroll-mt-28">
        <FeedSection id="topic-title" title={topicTitles[mode]}>
          {data?.length ? (
            <TopicCards topics={data} mode={mode} />
          ) : (
            <FeedNotice
              error={!!error}
              message="Aún no hay temas disponibles."
            />
          )}
        </FeedSection>
      </div>
      {mode !== "all" &&
        data
          ?.slice(0, 4)
          .map((topic) => (
            <CatalogRow
              key={topic.slug}
              id={`topic-${topic.slug}`}
              client={client}
              now={now}
              title={topicsBySlug.get(topic.slug)?.[mode] ?? topic.name}
              search={{ mode, topic: topic.slug }}
              topicIds={[topic.id, ...topic.children.map((child) => child.id)]}
              optional
            />
          ))}
    </>
  )
}

function TopicCards({ topics, mode }: { topics: Topic[]; mode: Mode }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
      {topics.map(({ slug, name }) => {
        const topic = topicsBySlug.get(slug)
        return (
          <li key={slug} className="grid min-w-0">
            <FeedLink
              href={searchPath({
                mode: mode === "communities" ? "communities" : "events",
                topic: slug,
              })}
              className="group relative isolate flex aspect-3/2 w-full min-w-0 flex-col items-start justify-between overflow-hidden rounded-2xl bg-[#def3e9] p-3 text-base font-black tracking-tight wrap-anywhere text-[#10291e] sm:rounded-3xl sm:p-5 sm:text-xl xl:text-2xl"
            >
              {topic && (
                <Image
                  src={topic.image}
                  fill
                  alt=""
                  unoptimized
                  className="-z-10 object-cover object-left motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                />
              )}
              <span
                className={
                  mode === "events"
                    ? "max-w-[68%] leading-tight text-balance"
                    : undefined
                }
              >
                {mode === "events" ? (topic?.plan ?? name) : name}
              </span>
              <ArrowUpRight aria-hidden className="size-5 sm:size-7" />
            </FeedLink>
          </li>
        )
      })}
    </ul>
  )
}
