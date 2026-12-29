import { Suspense } from "react"
import { ResultsNavigation } from "@/components/navigation/public-navigation"
import { getFields } from "@/components/navigation/search/search-fields"
import { getCategories, isCampusPlace } from "@/lib/search-suggestions"
import { parseSearch, searchPath } from "@/lib/public-search"
import { SearchMain, SearchNavigationSkeleton } from "./search-shell"

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const params = await searchParams
  const search = parseSearch(params)

  return (
    <>
      <Suspense fallback={<SearchNavigationSkeleton />}>
        <SearchNavigation params={params} place={search.place} />
      </Suspense>
      <SearchMain
        title={
          search.mode === "events"
            ? "Búsqueda de eventos"
            : "Búsqueda de comunidades"
        }
      >
        <p className="mt-2 text-muted-foreground">
          Los resultados se incorporarán próximamente.
        </p>
        <dl className="mt-6 space-y-4">
          {getFields(search.mode, search).ordered.map(
            ({ id, label, value, summary }) => (
              <div key={id}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-bold">{value || summary}</dd>
              </div>
            )
          )}
        </dl>
      </SearchMain>
    </>
  )
}

async function SearchNavigation({
  params,
  place,
}: {
  params: Awaited<PageProps<"/search">["searchParams"]>
  place?: string
}) {
  const [topics, sharedPlace] = await Promise.all([
    getCategories(),
    isCampusPlace(place),
  ])
  const search = parseSearch(params, topics ?? [])
  return (
    <ResultsNavigation
      key={searchPath({ ...search, topic: undefined })}
      topics={topics}
      search={search}
      sharedPlace={sharedPlace}
    />
  )
}
