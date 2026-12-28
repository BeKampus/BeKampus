import { FeedLink } from "@/components/feed/feed-link"
import { ArrowRight } from "lucide-react"
import { feedPaths } from "@/lib/public-search"
import { CampusSticker } from "../campus-sticker"
import { sectionTitle } from "../feed-section"

const steps = [
  {
    sticker: "explore",
    title: "Elige un plan",
    text: "Busca por fecha, tema o sede y encuentra algo que te guste.",
  },
  {
    sticker: "connect",
    title: "Conoce al grupo",
    text: "Descubre quién organiza el encuentro y qué otras actividades propone.",
  },
  {
    sticker: "signup",
    title: "Revisa cómo asistir",
    text: "Mira si la entrada es libre, si puedes reservar aquí o si hay un formulario.",
  },
  {
    sticker: "meet",
    title: "¡Nos vemos allá!",
    text: "Confirma la hora y el lugar, invita a tus amigos y conoce gente nueva.",
  },
] as const

export function FeedGuide() {
  return (
    <section
      aria-labelledby="about"
      className="flex flex-col items-center gap-7 text-[#063e30] md:gap-9"
    >
      <h2
        id="about"
        tabIndex={-1}
        className={`${sectionTitle} scroll-mt-44 text-center md:scroll-mt-28`}
      >
        Cómo funciona BeKampus
      </h2>
      <ol className="grid w-full gap-6 md:grid-cols-4 md:gap-4 lg:gap-8">
        {steps.map(({ sticker, title, text }, index) => (
          <li
            key={sticker}
            className="relative flex items-center gap-4 even:flex-row-reverse md:flex-col md:text-center md:even:flex-col"
          >
            {index > 0 && (
              <svg
                aria-hidden
                viewBox="0 0 180 40"
                fill="none"
                className="absolute top-10 -left-2 hidden w-[calc(100%-5.5rem)] -translate-x-1/2 md:block lg:top-12 lg:-left-4 lg:w-[calc(100%-6rem)]"
              >
                <path
                  d="M1 27 Q64 38 87 18 C108 -11 58 3 82 21 Q109 41 179 19"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="5 7"
                />
              </svg>
            )}
            <CampusSticker
              name={sticker}
              className="w-[24%] max-w-24 shrink-0 md:w-24 lg:w-28 lg:max-w-none"
            />
            <div>
              <h3 className="text-lg leading-tight font-black tracking-tight text-balance lg:text-xl">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-pretty text-[#345249] lg:text-base">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <FeedLink
        href={feedPaths.events}
        className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#e7f4c8] px-6 font-bold hover:bg-[#daefa6] motion-safe:transition-[background-color,scale] motion-safe:duration-200 motion-safe:active:scale-95"
      >
        Explorar eventos{" "}
        <ArrowRight
          size={18}
          aria-hidden
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
        />
      </FeedLink>
    </section>
  )
}
