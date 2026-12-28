import { ResultsNavigation } from "@/components/navigation/public-navigation"
import { getFields } from "@/components/navigation/search/search-fields"
import { getCategories, isCampusPlace } from "@/lib/search-suggestions"
import { parseSearch, searchPath, searchText } from "@/lib/public-search"

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const params = await searchParams
  const [topics, sharedPlace] = await Promise.all([
    getCategories(),
    isCampusPlace(searchText("place", params.place)),
  ])
  const search = parseSearch(params, topics ?? [])

  return (
    <>
      <ResultsNavigation
        key={searchPath({ ...search, topic: undefined })}
        topics={topics}
        search={search}
        sharedPlace={sharedPlace}
      />
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto min-h-[calc(100svh+12rem)] max-w-4xl px-6 pt-40 pb-24 md:pt-72"
      >
        <h1 className="text-2xl font-black md:text-3xl">
          Búsqueda de {search.mode === "events" ? "eventos" : "comunidades"}
        </h1>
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
      </main>
    </>
  )
}
