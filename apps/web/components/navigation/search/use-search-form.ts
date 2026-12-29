import { useCallback, useEffect, useState, useTransition } from "react"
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

type Draft = Criteria & { clearedTopic?: string }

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
  const [submitting, startNavigation] = useTransition()
  const [pendingMode, changeMode] = useState<Scope>()
  const [drafts, setDrafts] = useState(() => initialDrafts(search, sharedPlace))
  const [panel, changePanel] = useState<Field | null>(null)
  // Typing previews suggestions. Only a pick or an explicit search commits text.
  const [input, setInput] = useState<string>()
  const setPanel = useCallback((field: Field | null) => {
    setInput(undefined)
    changePanel(field)
  }, [])
  const setPendingMode = useCallback((mode?: Scope) => {
    setInput(undefined)
    changeMode(mode)
  }, [])
  // "All" is a feed tab. A search always targets events or communities.
  const currentScope = current === "all" ? "events" : current
  const scope = pendingMode ?? currentScope
  const open = panel !== null
  useEffect(() => {
    if (open) router.prefetch(searchPath({ mode: scope }))
  }, [open, router, scope])

  const { clearedTopic, ...selection } = drafts[scope]
  const draft =
    input !== undefined && (panel === "query" || panel === "place")
      ? { ...selection, [panel]: input }
      : selection
  useSuggestionPreload(scope, open)
  const fields = getFields(scope, draft)
  const active =
    panel === "dates" || panel === "kind" ? fields.middle.id : panel
  const summary = getFields(currentScope, search ?? {})
  const restore = useCallback(() => {
    setPendingMode(undefined)
    if (search) setDrafts(initialDrafts(search, sharedPlace))
  }, [search, sharedPlace, setPendingMode])

  // A typed place must match a suggestion before submitting.
  const place = draft.place?.trim()
  const places = useSuggestions(
    scope,
    "place",
    active === "place" ? (place ?? "") : undefined
  )

  function update(changes: Draft) {
    setDrafts((prev) => ({ ...prev, [scope]: { ...prev[scope], ...changes } }))
  }

  function pick(field: TextFieldId, name: string) {
    setInput(undefined)
    update({ [field]: name })
  }

  function clear(field?: Field) {
    setInput(undefined)
    if (!field)
      setDrafts((prev) => ({
        ...prev,
        [scope]: { clearedTopic: search?.topic },
      }))
    else if (field === "dates") update({ from: undefined, to: undefined })
    else update({ [field]: undefined })
  }

  async function submit(close: () => void) {
    if (submitting) return
    let selected = place
    if (place && active === "place" && input !== undefined) {
      // Enter can arrive before the debounced request. A canceled request
      // means the user has since edited the field or closed the form.
      const items = await places.getItems()
      if (!items) return
      selected = items.find(
        (item) => normalize(item.name) === normalize(place)
      )?.name
      if (!selected) return
    }
    const href = searchPath({
      ...draft,
      mode: scope,
      topic: search?.topic === clearedTopic ? undefined : search?.topic,
      query: draft.query?.trim(),
      place: selected,
    })
    // Close the form in the same transition that replaces the current view.
    startNavigation(() => {
      router.push(href)
      setPanel(null)
      close()
    })
  }

  return {
    scope,
    setPendingMode,
    setInput,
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
    submitting,
    results: !!search,
  }
}

export type SearchForm = ReturnType<typeof useSearchForm>
