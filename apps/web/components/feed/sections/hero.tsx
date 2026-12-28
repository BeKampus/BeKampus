import Image from "next/image"
import { ArrowDown } from "lucide-react"
import type { Mode } from "@/lib/public-search"
import { CampusMotion } from "./hero-campus"
import { HeroMotion } from "./hero-motion"

const copy = {
  all: {
    title: ["¿Qué hay después", "de clase?"],
    description:
      "Descubre eventos y comunidades en tu universidad y conoce a gente con tus mismos intereses.",
    verb: "Descubre",
    examples: ["conciertos", "talleres", "comunidades"],
    context: " en tu universidad",
    ending: "y conoce a gente con tus mismos intereses.",
    action: "Explorar BeKampus",
  },
  events: {
    title: ["¿Qué planes hay", "en la U?"],
    description:
      "Encuentra talleres, conciertos y encuentros que encajen en tu horario de clases.",
    verb: "Encuentra",
    examples: ["talleres", "conciertos", "torneos"],
    context: "",
    ending: "que encajen en tu horario de clases.",
    action: "Explorar eventos",
  },
  communities: {
    title: ["¿Quién comparte", "tus gustos?"],
    description:
      "Conoce colectivos, clubes y grupos de estudio que se reúnen en tu universidad.",
    verb: "Conoce",
    examples: ["colectivos", "clubes", "grupos de estudio"],
    context: "",
    ending: "que se reúnen en tu universidad.",
    action: "Explorar comunidades",
  },
}

export function Hero({ mode }: { mode: Mode }) {
  const { title, description, verb, examples, context, ending, action } =
    copy[mode]

  return (
    <HeroMotion className="relative isolate mx-auto w-[calc(100%-1.5rem)] max-w-480 overflow-hidden rounded-3xl bg-linear-to-b from-[#83d6ec] to-[#3cd9f5] text-center text-[#052d28] sm:from-[#50d2eb] sm:to-[#55d6ef] md:w-[calc(100%-2rem)] md:rounded-4xl">
      {/* Both illustrations meet the sky at the top and keep their natural proportions. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 mask-t-from-80% mask-t-to-100% sm:mask-t-from-92%">
        <picture className="block">
          <source
            media="(min-width: 40rem)"
            srcSet="/feed/campus.webp"
            width={1706}
            height={922}
          />
          <Image
            src="/feed/campus-mobile.webp"
            width={1536}
            height={1024}
            alt=""
            unoptimized
            fetchPriority="high"
            loading="eager"
            className="h-auto w-full"
          />
        </picture>
        <CampusMotion />
      </div>
      <div className="flex flex-col items-center px-4 pt-9 pb-[54%] group-data-motion-ready/hero:animate-hero-enter sm:pt-12 sm:pb-[19%] md:pt-[clamp(7rem,9vw,11rem)]">
        <h1 className="text-[clamp(1.875rem,9.6vw,3.5rem)] leading-[1.02] font-black tracking-[-0.045em] sm:text-[clamp(2.75rem,5.3vw,6.25rem)]">
          {title[0]} <span className="block">{title[1]}</span>
        </h1>
        <p className="mt-4 grid min-h-[3lh] w-full max-w-116 items-center text-base leading-snug font-bold text-balance sm:max-w-[min(56%,34rem)] md:text-lg lg:min-h-[2lh] xl:text-xl">
          <span className="col-start-1 row-start-1 group-data-motion-ready/hero:pointer-events-none group-data-motion-ready/hero:opacity-0 group-data-motion-ready/hero:select-none">
            {description}
          </span>
          <span
            aria-hidden="true"
            className="invisible col-start-1 row-start-1 group-data-motion-ready/hero:visible"
          >
            <span className="grid items-center">
              {examples.map((example) => (
                <span
                  key={example}
                  className="col-start-1 row-start-1 group-data-motion-ready/hero:animate-hero-caption nth-2:[animation-delay:-8s]! nth-3:[animation-delay:-4s]!"
                >
                  {verb}{" "}
                  <strong className="bg-[linear-gradient(175deg,transparent_61%,#ffda75_62%_86%,transparent_87%)] font-black whitespace-nowrap">
                    {example}
                  </strong>
                  {context}
                </span>
              ))}
            </span>
            {ending}
          </span>
        </p>
        <a
          href="#discover"
          className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#063e30] py-2 pr-2 pl-5 font-black text-white shadow-[0_3px_0_#032c23] transition-colors hover:bg-[#12543e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#062f23] motion-safe:transition-[background-color,transform,box-shadow] motion-safe:active:translate-y-[3px] motion-safe:active:shadow-none md:mt-6 xl:text-lg"
        >
          {action}
          <span className="grid size-8 place-items-center rounded-full bg-[#ffda75] text-[#063e30]">
            <ArrowDown aria-hidden size={18} strokeWidth={2.5} />
          </span>
        </a>
      </div>
    </HeroMotion>
  )
}
