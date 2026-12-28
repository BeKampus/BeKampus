import { Suspense } from "react"
import { connection } from "next/server"
import { createPublicClient } from "@/lib/supabase/server"
import { bogotaDate, type Mode } from "@/lib/public-search"
import { collections } from "./sections/catalog/collections"
import { CatalogRow } from "./sections/catalog/catalog-rows"
import { DiscoveryLinks } from "./sections/catalog/discovery-links"
import { FeedTopics } from "./sections/catalog/feed-topics"
import { UpcomingGroups } from "./sections/catalog/upcoming-groups"
import { FeedGuide } from "./sections/home/feed-guide"
import { FeedBenefits } from "./sections/home/feed-benefits"
import { OrganizerBanner } from "./sections/organizer-banner"
import { Hero } from "./sections/hero"

export async function Feed({ mode }: { mode: Mode }) {
  await connection()
  const client = createPublicClient()
  const now = new Date()
  const today = bogotaDate(now)

  return (
    <>
      <Hero mode={mode} />
      <div className="mx-auto grid max-w-352 grid-cols-1 gap-x-8 gap-y-12 px-5 pt-9 pb-14 *:col-span-full md:gap-y-16 md:px-10 md:pt-13 lg:grid-cols-2 lg:px-16 [&_a]:scroll-mt-44 [&_a]:scroll-mb-24 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-strong md:[&_a]:scroll-mt-28 lg:[&>section:has(ul>li:only-child)]:col-span-1">
        <DiscoveryLinks mode={mode} today={today} />
        {mode === "communities" && (
          <Suspense>
            <UpcomingGroups client={client} now={now} />
          </Suspense>
        )}
        {collections(mode, today).map((row) => (
          <CatalogRow key={row.id} client={client} now={now} {...row} />
        ))}
        <FeedTopics client={client} mode={mode} now={now} />
        {mode === "all" && (
          <>
            <FeedGuide />
            <FeedBenefits />
          </>
        )}
        <OrganizerBanner mode={mode} />
      </div>
    </>
  )
}
