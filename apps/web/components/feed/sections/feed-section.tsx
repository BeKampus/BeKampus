import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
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
  children,
}: {
  id: string
  title: string
  href?: string
  children: ReactNode
}) {
  const heading = (
    <h2 id={id} className={sectionTitle}>
      {title}
    </h2>
  )
  return (
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-4 md:gap-5"
    >
      {href ? (
        <Link
          href={href}
          prefetch={false}
          className="group flex min-h-11 items-center justify-between gap-3 rounded-lg hover:text-[#305532]"
        >
          {heading}
          <span className="flex shrink-0 items-center gap-1.5 font-bold text-brand-strong">
            <span className="text-sm underline-offset-4 group-hover:underline">
              Ver todo
            </span>
            <ArrowUpRight
              aria-hidden
              size={18}
              className="box-content rounded-full bg-emerald-50 p-2 group-hover:bg-emerald-100"
            />
          </span>
        </Link>
      ) : (
        heading
      )}
      {children}
    </section>
  )
}

export function cardRow(scroll: boolean) {
  return cn(
    "grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5",
    scroll &&
      "[scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-strong max-sm:-mx-5 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-5 max-sm:auto-cols-[min(78vw,20rem)] max-sm:grid-flow-col max-sm:overflow-x-auto max-sm:px-5 max-sm:*:snap-start [&::-webkit-scrollbar]:hidden"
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
      className={
        topics ? "grid grid-cols-2 gap-3 lg:grid-cols-4" : cardRow(true)
      }
    >
      <span className="sr-only">Cargando {title.toLowerCase()}…</span>
      {Array.from({ length: 4 }, (_, index) =>
        topics ? (
          <Skeleton
            key={index}
            className="aspect-[3/2] w-full min-w-0 rounded-3xl"
          />
        ) : (
          <div key={index} className="flex flex-col gap-2.5">
            <Skeleton className="aspect-[8/5] rounded-3xl" />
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
}: {
  error: boolean
  message: string
}) {
  return (
    <Empty className="border px-5 py-7">
      <EmptyHeader>
        <EmptyTitle role="status">
          {error ? "No pudimos cargar esta sección." : message}
        </EmptyTitle>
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
