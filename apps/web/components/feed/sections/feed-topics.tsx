import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { feedTopics } from "@/lib/feed"
import { searchPath, type Scope } from "@/lib/public-search"
import type { createPublicClient } from "@/lib/supabase/server"
import { FeedLoading, FeedNotice, FeedSection } from "./feed-section"

const topicImages = new Map([
  ["bienestar", "/feed/wellness.webp"],
  ["cultura", "/feed/culture.webp"],
  ["deportes", "/feed/sports.webp"],
  ["tecnologia", "/feed/technology.webp"],
])

type Props = {
  client: ReturnType<typeof createPublicClient>
  mode: Scope
}

export function FeedTopics(props: Props) {
  return (
    <div id="topics" tabIndex={-1} className="scroll-mt-44 md:scroll-mt-28">
      <FeedSection id="topic-title" title="Explora por tema">
        <Suspense fallback={<FeedLoading title="temas" topics />}>
          <TopicCards {...props} />
        </Suspense>
      </FeedSection>
    </div>
  )
}

async function TopicCards({ client, mode }: Props) {
  const { data, error } = await feedTopics(client)
  if (!data?.length)
    return (
      <FeedNotice error={!!error} message="Aún no hay temas disponibles." />
    )

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
      {data.map(({ slug, name }) => {
        const image = topicImages.get(slug)
        return (
          <li key={slug} className="grid min-w-0">
            <Link
              href={searchPath({ mode, topic: slug })}
              prefetch={false}
              className="group relative isolate flex aspect-[3/2] w-full min-w-0 flex-col items-start justify-between overflow-hidden rounded-2xl bg-[#def3e9] p-3 text-base font-black tracking-tight wrap-anywhere text-[#10291e] sm:rounded-3xl sm:p-5 sm:text-xl xl:text-2xl"
            >
              {image && (
                <Image
                  src={image}
                  fill
                  alt=""
                  unoptimized
                  className="-z-10 object-cover object-left motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                />
              )}
              <span>{name}</span>
              <ArrowUpRight aria-hidden className="size-5 sm:size-7" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
