import Image from "next/image"
import Link from "next/link"
import { ArrowUp, ArrowUpRight } from "lucide-react"
import { feedPaths, searchPath } from "@/lib/public-search"

export function FeedFooter() {
  return (
    <footer className="mx-auto w-[calc(100%-1.5rem)] max-w-480 rounded-3xl bg-[#192b21] px-6 py-9 text-white md:w-[calc(100%-2rem)] md:rounded-4xl md:px-12 md:py-14 [&_a]:scroll-mb-24 [&_a]:rounded-sm [&_a]:underline-offset-4 [&_a]:hover:underline [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-[#ddecad]">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-9 pb-8 sm:grid-cols-[1fr_auto] md:pb-11">
          <div>
            <Link
              href={feedPaths.all}
              aria-label="BeKampus, inicio"
              className="inline-flex min-h-11 items-center"
            >
              <Image
                src="/navigation/bekampus-dark.webp"
                alt="BeKampus"
                width={172}
                height={49}
                unoptimized
              />
            </Link>
            <p className="mt-4 max-w-xs text-lg leading-snug text-[#e1ead8]">
              Eventos y comunidades para vivir la universidad en Bogotá.
            </p>
          </div>
          <nav
            aria-label="Enlaces del pie de página"
            className="grid grid-cols-2 gap-x-6 gap-y-4 md:gap-x-14"
          >
            <div>
              <h2 className="mb-1 font-black text-[#ddecad]">Explora</h2>
              <ul className="text-sm text-[#e1ead8] [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
                <li>
                  <Link href={searchPath({ mode: "events" })} prefetch={false}>
                    Todos los eventos
                  </Link>
                </li>
                <li>
                  <Link
                    href={searchPath({ mode: "communities" })}
                    prefetch={false}
                  >
                    Todas las comunidades
                  </Link>
                </li>
                <li>
                  <a href="#topics">Temas</a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="mb-1 font-black text-[#ddecad]">BeKampus</h2>
              <ul className="text-sm text-[#e1ead8] [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:gap-1.5">
                <li>
                  <Link href="/#about">Cómo funciona</Link>
                </li>
                <li>
                  <a href="https://bogota.unal.edu.co/">
                    UNAL Bogotá <ArrowUpRight size={15} aria-hidden />
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-white/20 pt-4 text-sm text-[#e1ead8]">
          <p>BeKampus · Bogotá, Colombia</p>
          <a
            href="#content"
            className="inline-flex min-h-11 items-center gap-2"
          >
            Volver arriba <ArrowUp size={15} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  )
}
