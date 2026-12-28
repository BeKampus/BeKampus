import { FeedLink } from "@/components/feed/feed-link"
import { ArrowUpRight } from "lucide-react"
import { feedPaths } from "@/lib/public-search"
import { CampusSticker } from "../campus-sticker"
import { FeedSection } from "../feed-section"

export function FeedBenefits() {
  return (
    <FeedSection id="benefits" title="¿Por qué usar BeKampus?">
      <div className="mt-3 grid grid-cols-2 gap-3 text-[#142e28] sm:gap-5 md:grid-cols-[1.3fr_1fr_1fr] lg:mt-4 lg:gap-5 [&_h3]:text-xl [&_h3]:leading-tight [&_h3]:font-black [&_h3]:tracking-tight [&_h3]:text-balance sm:[&_h3]:text-2xl [&_p]:mt-2 [&_p]:text-sm [&_p]:text-pretty lg:[&_p]:text-base">
        <FeedLink
          href={feedPaths.communities}
          className="group relative col-span-2 flex flex-col justify-between rounded-3xl bg-[#d7c5fa] p-5 sm:p-7 md:col-span-1 md:row-span-2 lg:rounded-4xl lg:p-7"
        >
          <h3>Encuentra tu parche</h3>
          <CampusSticker
            name="friends"
            className="mx-auto my-3 w-4/5 max-w-72 -rotate-3 motion-safe:transition-transform motion-safe:group-hover:rotate-0 md:my-3 md:w-[110%] md:max-w-80 md:self-center"
          />
          <div>
            <p>
              Conoce a quienes también se apuntan a un ensayo, una caminata o
              una tarde de código.
            </p>
            <span className="mt-4 inline-flex min-h-11 items-center gap-1 rounded-full bg-white px-4 text-sm font-black underline-offset-4 group-hover:underline">
              Ver comunidades <ArrowUpRight size={17} aria-hidden />
            </span>
          </div>
        </FeedLink>
        <FeedLink
          href={feedPaths.events}
          className="group relative col-span-2 my-1 flex min-h-44 items-center rounded-3xl bg-[#ffb5a4] p-5 sm:min-h-52 sm:p-7 md:my-0 lg:min-h-52 lg:rounded-4xl lg:p-7"
        >
          <div className="w-3/5 sm:w-[55%]">
            <h3>Planes entre clases</h3>
            <p>Busca por fecha y aprovecha ese hueco en tu horario.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-black underline-offset-4 group-hover:underline">
              Ver eventos <ArrowUpRight size={17} aria-hidden />
            </span>
          </div>
          <CampusSticker
            name="calendar"
            className="absolute -top-3 -right-2 w-[43%] max-w-44 rotate-6 motion-safe:transition-transform motion-safe:group-hover:rotate-0 sm:-top-6 sm:max-w-56 lg:-top-7 lg:max-w-56"
          />
        </FeedLink>
        <div className="flex flex-col justify-between rounded-3xl bg-[#ddefa5] p-4 sm:p-7 lg:rounded-4xl">
          <CampusSticker
            name="tickets"
            className="mx-auto -mt-6 mb-3 w-[95%] max-w-40 -rotate-6 sm:-mt-10"
          />
          <div>
            <h3>Reserva tu cupo</h3>
            <p>Asegura tu lugar en talleres con cupos limitados.</p>
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-3xl bg-[#b5e6fc] p-4 sm:p-7 lg:rounded-4xl">
          <div>
            <h3>¿Dónde es?</h3>
            <p>Revisa la sede y el lugar antes de salir de clase.</p>
          </div>
          <CampusSticker
            name="map"
            className="mt-3 -mr-5 -mb-6 w-[95%] max-w-40 rotate-6 self-end sm:-mr-8 sm:-mb-10"
          />
        </div>
      </div>
    </FeedSection>
  )
}
