"use client"

import Image from "next/image"
import { useState } from "react"
import { ImageOff } from "lucide-react"

export function Thumbnail({ src }: { src: string | null }) {
  const [failed, setFailed] = useState<string | null>(null)

  // Only bundled seed images are supported until organizer uploads land.
  if (!src || src === failed || !/^\/examples\/[a-z0-9-]+\.webp$/.test(src)) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
        <ImageOff aria-hidden size={24} />
        Sin imagen
      </div>
    )
  }

  return (
    <Image
      alt=""
      src={src}
      fill
      unoptimized
      className="object-cover"
      onError={() => setFailed(src)}
    />
  )
}
