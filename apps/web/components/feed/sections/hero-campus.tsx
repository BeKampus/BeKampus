import { cn } from "@workspace/ui/lib/utils"

// Each mask follows a landmark in the mobile and desktop paintings.
function PaintedLayer({
  mobile,
  desktop,
  className,
}: {
  mobile: string
  desktop: string
  className: string
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 bg-[url('/feed/campus-mobile.webp')] bg-size-[100%_100%] bg-no-repeat sm:bg-[url('/feed/campus.webp')]",
        "mask-[radial-gradient(ellipse_var(--region),black_42%,transparent)]",
        mobile,
        desktop,
        className
      )}
    />
  )
}

function CampusPainting() {
  return (
    <>
      <PaintedLayer
        mobile="[--region:52%_13%_at_55%_66%]"
        desktop="sm:[--region:52%_13%_at_55%_75%]"
        className="translate-y-[calc(var(--hero-scroll)*-0.2)]"
      />
      <PaintedLayer
        mobile="[--region:36%_31%_at_9%_33%]"
        desktop="sm:[--region:26%_38%_at_9%_26%]"
        className="origin-[4%_52%] animate-hero-sway"
      />
      <PaintedLayer
        mobile="[--region:8%_13%_at_82%_72%]"
        desktop="sm:[--region:6%_11%_at_87%_77%]"
        className="origin-[85%_85%] animate-hero-sway [--sway:1.5deg] [animation-delay:-2s] [animation-duration:1.8s]"
      />
    </>
  )
}

function CampusSky() {
  return (
    <div className="absolute inset-0 translate-y-[calc(var(--hero-scroll)*-0.48)] transition-transform">
      <div className="absolute top-[43%] right-[2%] w-[16%] animate-hero-cloud text-[#ffefbd]/75 sm:top-1/2 sm:w-[14%]">
        <svg viewBox="0 0 180 28" fill="currentColor">
          <path d="M0 26c13-3 30-4 45-8 7-2 11-7 24-7 5-6 13-9 24-8 8 1 11 4 21 6 8 0 14 0 20 5 8 0 13 1 17 4 10 1 23 2 29 4-27 2-57 2-83 3L0 26Z" />
          <path d="M29 11c13-2 21-8 34-7l16-3c-7 3-12 6-17 8Z" opacity=".5" />
        </svg>
      </div>
      <div className="absolute top-1/2 right-[4%] w-[12%] animate-hero-flight text-[#24696c] sm:top-[56%] sm:w-[8%]">
        <svg
          className="overflow-visible [&_path]:origin-bottom [&_path]:animate-hero-flap [&_path]:[transform-box:fill-box]"
          viewBox="0 0 98 36"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        >
          <path d="M2 16q7-3 11 3 5-7 12-6" />
          <path
            style={{ animationDelay: "-400ms" }}
            d="M36 29q6-2 9 3 4-5 9-5"
          />
          <path
            style={{ animationDelay: "-180ms" }}
            d="M62 10q7-5 14 0 4-8 13-8"
          />
        </svg>
      </div>
    </div>
  )
}

function Cyclist() {
  return (
    <div className="absolute top-[83%] left-[4%] w-[92%] animate-hero-cross sm:top-[88%]">
      <svg
        className="w-[clamp(14px,2.65vw,46px)]"
        viewBox="0 0 36 27"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g stroke="#184d37" strokeWidth="1.5">
          <circle cx="7" cy="20" r="5.5" />
          <circle cx="29" cy="20" r="5.5" />
          <path d="m7 20 5-8h12l-7 8H7m10 0-5-8-1-3m18 11-4-10h-3" />
        </g>
        <path
          className="origin-top-left animate-hero-step [transform-box:fill-box]"
          d="m13 9 5 4-3 5"
          stroke="#204b37"
          strokeWidth="2.6"
        />
        <path d="m17 7 4 5 4-2" stroke="#204b37" strokeWidth="2.6" />
        <path d="m12 9 5-4 3 3-4 4Z" fill="#d98d36" />
        <circle cx="20" cy="4" r="2.8" fill="#75402c" />
      </svg>
    </div>
  )
}

function Student({ companion = false }: { companion?: boolean }) {
  const animationDelay = companion ? "-220ms" : "0s"
  return (
    <svg
      viewBox="0 0 16 25"
      className={cn(
        "w-[clamp(8px,1.4vw,24px)] overflow-visible",
        companion ? "text-[#da9226]" : "text-[#b85534]"
      )}
      fill="none"
      strokeLinecap="round"
    >
      <ellipse cx="8" cy="23" rx="7" ry="1" fill="#234f3d" opacity=".35" />
      <g
        stroke="#184537"
        strokeWidth="2.2"
        className="[&_path]:origin-top [&_path]:animate-hero-step [&_path]:[transform-box:fill-box]"
      >
        <path d="M8 14v8" style={{ animationDelay }} />
        <path
          d="M8 14v8"
          style={{ animationDelay, animationDirection: "alternate-reverse" }}
        />
      </g>
      <circle cx="7" cy="4" r="2.6" fill="#75402c" />
      <path d="M4 4q0-5 5-2l1 3-3-2Z" fill="#173d34" />
      <path d="M7 8l1 6" stroke="currentColor" strokeWidth="5" />
      <path d="M11 9l1 4" stroke="#214b40" strokeWidth="3" />
      <path
        d="M7 9v6"
        style={{ animationDelay }}
        stroke="#8c502f"
        strokeWidth="1.7"
        className="origin-top animate-hero-step [transform-box:fill-box]"
      />
    </svg>
  )
}

export function CampusMotion() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 hidden group-data-motion-ready/hero:block"
    >
      <CampusPainting />
      <CampusSky />
      {["#cb961d", "#65942e"].map((color, index) => (
        <div
          key={color}
          className="absolute top-[36%] left-[24%] aspect-[1.8] w-[clamp(6px,0.9vw,14px)] animate-hero-leaf rounded-[85%_12%] sm:top-[34%] sm:left-[17%]"
          style={{
            backgroundColor: color,
            animationDelay: index ? "-4s" : "-1s",
          }}
        />
      ))}
      <div className="absolute inset-x-[33%] inset-y-0 translate-y-[calc(var(--hero-scroll)*0.33)] transition-transform sm:inset-x-[26%]">
        <Cyclist />
        <div className="absolute top-[82%] flex w-[88%] animate-hero-walk items-end gap-[0.15vw] sm:top-[87%]">
          <Student />
          <Student companion />
        </div>
      </div>
    </div>
  )
}
