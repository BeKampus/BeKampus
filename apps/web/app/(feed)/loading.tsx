import { Skeleton } from "@workspace/ui/components/skeleton"
import { FeedLoading } from "@/components/feed/sections/feed-section"

export default function Loading() {
  return (
    <>
      <Skeleton className="mx-auto h-[clamp(20rem,42vw,35rem)] w-[calc(100%-1.5rem)] max-w-480 rounded-3xl md:w-[calc(100%-2rem)] md:rounded-4xl" />
      <div className="mx-auto max-w-352 px-5 py-9 md:px-10 lg:px-16">
        <FeedLoading title="exploración" />
      </div>
    </>
  )
}
