import { ArrowRight } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import type { Mode } from "@/lib/public-search"
import { CampusSticker } from "./campus-sticker"

const messages = {
  all: {
    stickers: ["organizer", "musician"],
    title: "Únete a BeKampus",
    text: "Sigue a tus grupos favoritos y reserva tu cupo en sus actividades. ¿Lideras un semillero o un club? Invita al campus a tu próximo encuentro.",
  },
  events: {
    stickers: ["fan", "singer"],
    title: "Haz parte del próximo plan",
    text: "Marca los eventos que te interesan y reserva tu cupo. ¿Organizas uno? Compártelo y gestiona la asistencia con tu equipo.",
  },
  communities: {
    stickers: ["artist", "maker"],
    title: "Tu grupo tiene un lugar aquí",
    text: "Sigue a las comunidades que te inspiran o solicita un espacio para tu colectivo y comparte sus próximos encuentros.",
  },
} as const

export function OrganizerBanner({ mode }: { mode: Mode }) {
  const { title, text, stickers } = messages[mode]
  return (
    <section
      aria-labelledby="organizers"
      className="relative isolate mt-6 rounded-3xl border border-[#e4d6a9] bg-[#fff4cf] px-5 pt-8 pb-6 text-center text-[#063e30] shadow-[0_6px_0_#ffe39b] sm:rounded-4xl md:my-4 md:px-[22%] md:py-12 lg:py-16"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(#b67a1e12_1px,transparent_1px),linear-gradient(90deg,#b67a1e12_1px,transparent_1px)] [mask-image:radial-gradient(ellipse,transparent_28%,black_90%)] bg-size-[24px_24px]"
      />
      <div className="mx-auto mb-4 flex max-w-80 justify-between md:contents">
        {stickers.map((name, index) => (
          <CampusSticker
            key={name}
            name={name}
            className={cn(
              "w-[49%] md:absolute md:top-1/2 md:m-0 md:w-[23%] md:-translate-y-1/2",
              index === 0
                ? "-mt-14 -ml-6 -rotate-6 md:-left-3"
                : "-mt-12 -mr-6 rotate-6 md:-right-3"
            )}
          />
        ))}
      </div>
      <h2
        id="organizers"
        className="text-3xl leading-tight font-black tracking-tight text-balance lg:text-5xl"
      >
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-pretty lg:text-lg">{text}</p>
      <button
        type="button"
        disabled
        className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#063e30] py-2 pr-2 pl-6 font-black text-white shadow-[0_3px_0_#032c23] disabled:cursor-not-allowed"
      >
        Regístrate
        <span className="grid size-8 place-items-center rounded-full bg-[#ffda75] text-[#063e30]">
          <ArrowRight aria-hidden size={18} />
        </span>
      </button>
    </section>
  )
}
