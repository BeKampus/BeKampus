"use client"

import Link, { useLinkStatus } from "next/link"
import { LoaderCircle } from "lucide-react"
import type { ComponentProps } from "react"
import { cn } from "@workspace/ui/lib/utils"

function Pending() {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return (
    <span
      role="status"
      className="absolute inset-0 grid place-items-center rounded-[inherit] bg-background/90 text-brand-strong"
    >
      <LoaderCircle
        aria-hidden
        size={20}
        className="motion-safe:animate-spin"
      />
      <span className="sr-only">Cargando…</span>
    </span>
  )
}

export function FeedLink({
  className,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn("relative transition-colors active:bg-brand/10", className)}
    >
      {children}
      <Pending />
    </Link>
  )
}
