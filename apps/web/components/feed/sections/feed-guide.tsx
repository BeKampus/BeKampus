import { sectionTitle } from "./feed-section"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
  Ticket,
  UsersRound,
} from "lucide-react"
import { searchPath, type Mode } from "@/lib/public-search"

const exploreEvent = {
  title: "Elige un plan",
  text: "Explora por fecha, tema o sede y encuentra algo que te guste.",
  icon: Search,
}
const exploreGroup = {
  title: "Descubre quién se reúne",
  text: "Encuentra grupos estudiantiles, académicos y unidades universitarias.",
  icon: UsersRound,
}
const attendance = {
  title: "Revisa la modalidad",
  text: "La tarjeta indica si el plan es de entrada libre, con inscripción o con formulario externo.",
  icon: Ticket,
}

const guides = {
  all: {
    title: "Cómo funciona BeKampus",
    description:
      "La agenda y las comunidades de la universidad, en un mismo lugar.",
    steps: [exploreEvent, exploreGroup, attendance],
    mode: "events",
    action: "Buscar un plan",
  },
  events: {
    title: "Prepara tu próximo plan",
    description:
      "Antes de salir, revisa cuándo es el evento, dónde se hace y cómo participar.",
    steps: [
      {
        title: "Consulta la agenda",
        text: "Las fechas y horas se muestran en la hora de Bogotá.",
        icon: CalendarDays,
      },
      {
        title: "Ubica el encuentro",
        text: "Busca la sede y el lugar, o identifica los eventos en línea.",
        icon: MapPin,
      },
      attendance,
    ],
    mode: "events",
    action: "Buscar eventos",
  },
  communities: {
    title: "Encuentra un grupo afín",
    description:
      "En el campus hay colectivos creativos, grupos de estudio y espacios de bienestar.",
    steps: [
      exploreGroup,
      {
        title: "Explora por interés",
        text: "Usa los temas para descubrir grupos que trabajan en lo que te gusta.",
        icon: Search,
      },
      {
        title: "Identifica la sede",
        text: "Una comunidad puede reunirse en más de una sede. La tarjeta te muestra cuáles.",
        icon: MapPin,
      },
    ],
    mode: "communities",
    action: "Buscar comunidades",
  },
} as const

export function FeedGuide({ mode }: { mode: Mode }) {
  const guide = guides[mode]
  return (
    <section
      aria-labelledby="about"
      className="flex flex-col items-center gap-7 py-5 text-[#073e29] md:gap-10"
    >
      <div className="text-center">
        <h2
          id="about"
          tabIndex={-1}
          className={`${sectionTitle} scroll-mt-44 md:scroll-mt-28`}
        >
          {guide.title}
        </h2>
        <p className="mt-3 text-balance text-muted-foreground">
          {guide.description}
        </p>
      </div>
      <ul className="grid w-full gap-7 md:grid-cols-3 md:gap-0">
        {guide.steps.map(({ title, text, icon: Icon }, index) => (
          <li
            key={title}
            className="relative flex items-start gap-4 md:flex-col md:items-center md:px-3 md:text-center"
          >
            {index > 0 && (
              <svg
                aria-hidden
                viewBox="0 0 180 40"
                fill="none"
                className="absolute top-6 left-0 hidden w-[calc(100%-8rem)] -translate-x-1/2 md:block"
              >
                <path
                  d="M1 27 Q64 38 87 18 C108 -11 58 3 82 21 Q109 41 179 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span className="relative grid h-14 w-16 shrink-0 place-items-center md:h-24 md:w-32">
              <svg
                aria-hidden
                viewBox="0 0 130 90"
                className="absolute inset-0 size-full"
              >
                <path
                  fill={["#dfef9b", "#efd5f4", "#b1e6fc"][index]}
                  d="M3 36 Q22 17 92 5 L88 10 110 8 104 17 122 18 115 24 Q142 50 114 69 L118 71 68 84 72 79 25 85 30 78 9 74 14 68 0 54 8 48Z"
                />
                <path
                  d="M102 14l3-10m4 15 10-10m-5 17 11-3"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
              <Icon className="relative size-7 md:size-12" aria-hidden />
            </span>
            <div>
              <h3 className="text-lg leading-tight font-black text-balance md:text-xl">
                {title}
              </h3>
              <p className="mt-2 max-w-sm text-pretty text-muted-foreground">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Link
        href={searchPath({ mode: guide.mode })}
        prefetch={false}
        className="flex min-h-11 items-center gap-2 rounded-md font-black underline underline-offset-4 hover:decoration-2"
      >
        {guide.action} <ArrowRight size={17} aria-hidden />
      </Link>
    </section>
  )
}
