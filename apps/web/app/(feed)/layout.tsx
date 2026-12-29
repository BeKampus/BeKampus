import { FeedNavigation } from "@/components/navigation/public-navigation"
import { FeedFooter } from "@/components/feed/feed-footer"

export default function FeedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-4">
      <FeedNavigation />
      <main
        id="content"
        tabIndex={-1}
        className="pt-[calc(10rem+env(safe-area-inset-top))] outline-none md:pt-4"
      >
        {children}
      </main>
      <FeedFooter />
    </div>
  )
}
