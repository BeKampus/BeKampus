import { Skeleton } from "@workspace/ui/components/skeleton"
import { SearchMain, SearchNavigationSkeleton } from "./search-shell"

export default function Loading() {
  return (
    <>
      <SearchNavigationSkeleton label="Cargando búsqueda…" />
      <SearchMain title="Búsqueda">
        <div aria-hidden className="mt-6 grid gap-5">
          <Skeleton className="h-4 w-56 max-w-full" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-6 w-36" />
        </div>
      </SearchMain>
    </>
  )
}
