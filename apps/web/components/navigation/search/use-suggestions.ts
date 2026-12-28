import { useEffect, useRef, useState } from "react"
import {
  suggestionsPath,
  suggestionTtlSeconds,
  type Scope,
  type Suggestion,
  type TextFieldId,
} from "@/lib/public-search"

type ResponseState = { url: string; items: Suggestion[]; error?: boolean }

function suggestionsUrl(mode: Scope, field: TextFieldId, text: string) {
  return suggestionsPath + "?" + new URLSearchParams({ mode, field, text })
}

async function fetchSuggestions(
  url: string,
  signal?: AbortSignal
): Promise<Suggestion[]> {
  // Keep Vercel Preview authentication cookies on same-origin requests.
  const response = await fetch(url, { signal, credentials: "same-origin" })
  if (!response.ok) throw new Error("Failed to load suggestions")
  return response.json()
}

// Only share the four empty-field lists. Typed searches stay cancelable
// and never accumulate in this cache.
const initialLists = new Map<
  string,
  {
    expiresAt: number
    request: Promise<Suggestion[]>
  }
>()

export function initialSuggestions(mode: Scope, field: TextFieldId) {
  const url = suggestionsUrl(mode, field, "")
  const cached = initialLists.get(url)
  if (cached && cached.expiresAt > Date.now()) return cached.request

  const request = fetchSuggestions(url).catch((error) => {
    if (initialLists.get(url)?.request === request) initialLists.delete(url)
    throw error
  })
  initialLists.set(url, {
    request,
    expiresAt: Date.now() + suggestionTtlSeconds * 1000,
  })
  return request
}

export function useSuggestionPreload(scope: Scope, open: boolean) {
  useEffect(() => {
    // A failed preload is retried by the panel, which owns the error state.
    const requests = [initialSuggestions(scope, "query")]
    if (open) requests.push(initialSuggestions(scope, "place"))
    void Promise.allSettled(requests)
  }, [scope, open])
}

export function useSuggestions(mode: Scope, field: TextFieldId, text?: string) {
  const [response, setResponse] = useState<ResponseState>()
  const pending = useRef<Promise<Suggestion[] | null> | null>(null)
  const term = text?.trim()
  const url = term === undefined ? undefined : suggestionsUrl(mode, field, term)

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    const { signal } = controller

    async function load(endpoint: string) {
      try {
        if (term) await new Promise((resolve) => setTimeout(resolve, 180))
        if (signal.aborted) return null
        const items = await (term
          ? fetchSuggestions(endpoint, signal)
          : initialSuggestions(mode, field))
        if (signal.aborted) return null
        setResponse({ url: endpoint, items })
        return items
      } catch {
        if (signal.aborted) return null
        setResponse({ url: endpoint, items: [], error: true })
        return []
      }
    }

    pending.current = load(url)
    return () => {
      // Leave shared requests running for the next panel.
      controller.abort()
      pending.current = null
    }
  }, [url, mode, field, term])

  const current = response?.url === url ? response : undefined
  return {
    items: current?.items ?? [],
    error: current?.error,
    loading: !!url && !current,
    getItems: () => pending.current,
  }
}
