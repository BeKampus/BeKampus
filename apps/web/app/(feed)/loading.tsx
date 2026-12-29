import { Skeleton } from "@workspace/ui/components/skeleton"
import { FeedLoading } from "@/components/feed/sections/feed-section"

export default function Loading() {
  return (
    <>
      <Skeleton className="feed-frame h-[clamp(20rem,42vw,35rem)] rounded-3xl md:rounded-4xl" />
      <div className="feed-container py-9">
        <FeedLoading title="exploración" />
      </div>
    </>
  )
}
