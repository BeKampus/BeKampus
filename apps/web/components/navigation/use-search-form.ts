import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import {
  normalize,
  searchPath,
  type Criteria,
  type Field,
  type TextFieldId,
  type Mode,
  type Scope,
  type Search,
} from "@/lib/public-search"
import { getFields } from "./search-fields"
import { useSuggestionPreload, useSuggestions } from "./use-suggestions"

type Draft = Criteria & { pickedPlace?: string; clearedTopic?: string }

function initialDrafts(
  search?: Search,
  sharedPlace?: boolean
): Record<Scope, Draft> {
  const shared = {
    query: search?.query,
    place: sharedPlace ? search?.place : undefined,
  }
  return {
    events: search?.mode === "events" ? search : shared,
    communities: search?.mode === "communities" ? search : shared,
  }
}

export function useSearchForm(
  current: Mode,
  search?: Search,
  sharedPlace = false
) {
  const router = useRouter()
  const [pendingMode, setPendingMode] = useState<Scope>()
  const [drafts, setDrafts] = useState(() => initialDrafts(search, sharedPlace))
  const [panel, setPanel] = useState<Field | null>(null)
  // "All" is a feed tab. A search always targets events or communities.
  const currentScope = current === "all" ? "events" : current
  const scope = pendingMode ?? currentScope
  const { pickedPlace, clearedTopic, ...draft } = drafts[scope]
  useSuggestionPreload(scope, panel !== null)
  const fields = getFields(scope, draft)
  const active =
    panel === "dates" || panel === "kind" ? fields.middle.id : panel
  const summary = getFields(currentScope, search ?? {})
  const restore = useCallback(() => {
    setPendingMode(undefined)
    if (search) setDrafts(initialDrafts(search, sharedPlace))
  }, [search, sharedPlace])

  // Keep an edited place verifiable when the user moves to a different field.
  const place = draft.place?.trim()
  const confirmed =
    pickedPlace === place ||
    (place === search?.place && (sharedPlace || scope === search?.mode))
  const places = useSuggestions(
    scope,
    "place",
    active === "place" || (active && place && !confirmed)
      ? (place ?? "")
      : undefined
  )

  function update(changes: Draft) {
    setDrafts((prev) => ({ ...prev, [scope]: { ...prev[scope], ...changes } }))
  }

  function pick(field: TextFieldId, name: string) {
    if (field === "place") update({ place: name, pickedPlace: name })
    else update({ query: name })
  }

  function clear(field?: Field) {
    if (!field)
      setDrafts((prev) => ({
        ...prev,
        [scope]: { clearedTopic: search?.topic },
      }))
    else if (field === "dates") update({ from: undefined, to: undefined })
    else if (field === "place")
      update({ place: undefined, pickedPlace: undefined })
    else update({ [field]: undefined })
  }

  async function submit() {
    let selected = place
    if (place && !confirmed) {
      if (!active) {
        setPanel("place")
        return false
      }
      // Enter can arrive before the debounced request. A canceled request
      // means the user has since edited the field or closed the form.
      const items = await places.getItems()
      if (!items) return false
      selected = items.find(
        (item) => normalize(item.name) === normalize(place)
      )?.name
      if (!selected) {
        setPanel("place")
        return false
      }
    }
    router.push(
      searchPath({
        ...draft,
        mode: scope,
        topic: search?.topic === clearedTopic ? undefined : search?.topic,
        query: draft.query?.trim(),
        place: selected,
      })
    )
    window.scrollTo(0, 0)
    setPanel(null)
    return true
  }

  return {
    scope,
    setPendingMode,
    current,
    draft,
    places,
    fields,
    summary,
    restore,
    active,
    setPanel,
    update,
    pick,
    clear,
    submit,
    results: !!search,
  }
}

export type SearchForm = ReturnType<typeof useSearchForm>
