import type { ReactNode } from "react"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function SearchMain({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <main
      id="content"
      tabIndex={-1}
      className="mx-auto min-h-svh max-w-4xl px-6 pt-[calc(10rem+env(safe-area-inset-top))] pb-24 outline-none md:pt-72"
    >
      <h1 className="text-2xl font-black md:text-3xl">{title}</h1>
      {children}
    </main>
  )
}

export function SearchNavigationSkeleton({
  label = "Cargando los filtros de búsqueda…",
}: {
  label?: string
}) {
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-30 border-b bg-background px-5 pt-[calc(.625rem+env(safe-area-inset-top))] pb-3 md:px-6 md:pt-36"
    >
      <span className="sr-only">{label}</span>
      <Skeleton className="mx-auto h-14 w-full rounded-full md:h-17 md:max-w-3xl" />
      <div className="mx-auto mt-3 flex h-10 max-w-3xl gap-2 md:justify-evenly">
        <Skeleton className="w-20 rounded-full" />
        <Skeleton className="w-24 rounded-full" />
        <Skeleton className="w-20 rounded-full" />
        <Skeleton className="w-24 rounded-full" />
      </div>
    </div>
  )
}
