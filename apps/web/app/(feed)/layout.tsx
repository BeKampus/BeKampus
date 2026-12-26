import { FeedNavigation } from "@/components/navigation/public-navigation"

export default function FeedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen md:bg-canvas">
      <FeedNavigation />
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto min-h-[calc(100svh+12rem)] max-w-4xl px-6 pt-44 pb-24 md:pt-36"
      >
        {children}
      </main>
    </div>
  )
}
