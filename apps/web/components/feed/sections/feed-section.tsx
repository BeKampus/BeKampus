import type { ReactNode } from "react"
import { FeedLink } from "@/components/feed/feed-link"
import { ArrowUpRight } from "lucide-react"
import { cardRow } from "./catalog/card-row"
import { cn } from "@workspace/ui/lib/utils"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Skeleton } from "@workspace/ui/components/skeleton"

export const sectionTitle =
  "text-2xl leading-tight font-black tracking-tight text-balance md:text-3xl xl:text-4xl"

export function FeedSection({
  id,
  title,
  href,
  compact = false,
  children,
}: {
  id: string
  title: string
  href?: string
  compact?: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-4 md:gap-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id={id}
          className={cn(
            sectionTitle,
            "scroll-mt-44 md:scroll-mt-28",
            compact && "text-xl md:text-2xl xl:text-3xl"
          )}
        >
          {title}
        </h2>
        {href && (
          <FeedLink
            href={href}
            aria-label={`Ver todo · ${title}`}
            className="group flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg text-sm font-bold text-brand-strong underline-offset-4 hover:underline"
          >
            Ver todo
            <ArrowUpRight
              aria-hidden
              size={18}
              className="box-content rounded-full bg-emerald-50 p-2 group-hover:bg-emerald-100"
            />
          </FeedLink>
        )}
      </div>
      {children}
    </section>
  )
}

export function FeedLoading({
  title,
  topics = false,
}: {
  title: string
  topics?: boolean
}) {
  return (
    <div
      role="status"
      className={topics ? "grid grid-cols-2 gap-3 lg:grid-cols-4" : cardRow}
    >
      <span className="sr-only">Cargando {title.toLowerCase()}…</span>
      {Array.from({ length: 4 }, (_, index) =>
        topics ? (
          <Skeleton
            key={index}
            className="aspect-3/2 w-full min-w-0 rounded-3xl"
          />
        ) : (
          <div key={index} className="flex flex-col gap-2.5">
            <Skeleton className="aspect-8/5 rounded-3xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        )
      )}
    </div>
  )
}

export function FeedNotice({
  error,
  message,
  action,
}: {
  error: boolean
  message: string
  action?: ReactNode
}) {
  return (
    <Empty className="border px-5 py-7">
      <EmptyHeader>
        <EmptyTitle role="status">
          {error ? "No pudimos cargar esta sección." : message}
        </EmptyTitle>
        {!error && action}
        {error && (
          <EmptyDescription>
            <form method="get">
              <button
                type="submit"
                className="min-h-11 cursor-pointer scroll-my-44 rounded px-2 font-bold text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand-strong"
              >
                Reintentar
              </button>
            </form>
          </EmptyDescription>
        )}
      </EmptyHeader>
    </Empty>
  )
}
