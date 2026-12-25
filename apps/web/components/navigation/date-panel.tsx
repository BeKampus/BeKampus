import { useState } from "react"
import { DayPicker, TZDate } from "react-day-picker"
import { es } from "react-day-picker/locale"
import { dateLabel, timeZone, type Criteria } from "@/lib/public-search"

const asDay = (value: string) => new TZDate(value + "T12:00:00Z", timeZone)
const dayKey = new Intl.DateTimeFormat("sv-SE", { timeZone })
const weekdays = "DLMMJVS"

function presets(today: Date) {
  const offset = (days: number) =>
    dayKey.format(new Date(today.getTime() + days * 86400000))
  // On weekends, offer the next Monday to Friday.
  const weekday = today.getDay() || 7
  const start = weekday > 5 ? 8 - weekday : 0
  return [
    { label: "Hoy", from: offset(0), to: offset(0) },
    { label: "Mañana", from: offset(1), to: offset(1) },
    {
      label: "Esta semana",
      from: offset(start),
      to: offset(start ? start + 4 : 5 - weekday),
    },
  ]
}

const navButton =
  "pointer-events-auto grid size-9 place-items-center rounded-full hover:bg-muted aria-disabled:opacity-20"
const endPoint =
  "[&_button]:bg-foreground [&_button]:text-background [&_button:hover]:outline-2 [&_button:hover]:-outline-offset-3 [&_button:hover]:outline-background"

export default function DatePanel({
  draft,
  update,
  mobile,
}: {
  draft: Criteria
  update: (value: Criteria) => void
  mobile: boolean
}) {
  const [today] = useState(() => asDay(dayKey.format(new Date())))
  const { from, to } = draft
  const [month, setMonth] = useState<Date>(from ? asDay(from) : today)
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-1 md:grid md:grid-cols-[11.5rem_minmax(0,1fr)] md:gap-12 md:px-9 md:py-8 max-md:landscape:gap-1">
      <div className="grid shrink-0 grid-cols-[1fr_1.2fr_1.6fr] gap-1.5 min-[375px]:gap-3 md:grid-cols-1">
        {presets(today).map((preset) => (
          <button
            type="button"
            key={preset.label}
            aria-pressed={from === preset.from && (to ?? from) === preset.to}
            onClick={() => {
              setMonth(asDay(preset.from))
              update({ from: preset.from, to: preset.to })
            }}
            className="flex min-h-[72px] flex-col justify-center rounded-2xl border border-foreground/15 px-2 text-left text-sm leading-4 transition-colors hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-muted min-[375px]:px-3 md:px-4 md:text-base max-md:landscape:min-h-12"
          >
            <strong>{preset.label}</strong>
            <span className="mt-1 text-xs text-muted-foreground md:text-sm">
              {dateLabel(preset)}
            </span>
          </button>
        ))}
      </div>
      {mobile && (
        <div
          aria-hidden
          className="grid shrink-0 grid-cols-7 border-t bg-background pt-3 text-center text-xs font-bold text-muted-foreground landscape:pt-1"
        >
          {Array.from(weekdays, (letter, index) => (
            <span key={index}>{letter}</span>
          ))}
        </div>
      )}
      <DayPicker
        mode="range"
        resetOnSelect
        timeZone={timeZone}
        locale={es}
        weekStartsOn={0}
        month={month}
        onMonthChange={setMonth}
        numberOfMonths={mobile ? 2 : 1}
        today={today}
        startMonth={today}
        disabled={{ before: today }}
        selected={
          from
            ? { from: asDay(from), to: to ? asDay(to) : undefined }
            : undefined
        }
        onSelect={(range) =>
          update({
            from: range?.from && dayKey.format(range.from),
            to: range?.to && dayKey.format(range.to),
          })
        }
        modifiers={{
          continues: (day) =>
            !!from &&
            !!to &&
            dayKey.format(day) >= from &&
            day.getDate() ===
              new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate() &&
            dayKey.format(day) < to,
          resumed: (day) =>
            !!from &&
            !!to &&
            dayKey.format(day) <= to &&
            day.getDate() === 1 &&
            dayKey.format(day) > from,
        }}
        modifiersClassNames={{
          continues:
            "relative after:absolute after:inset-y-0 after:left-full after:w-4 after:bg-linear-to-r after:from-muted after:to-transparent after:pointer-events-none",
          resumed:
            "relative before:absolute before:inset-y-0 before:right-full before:w-4 before:bg-linear-to-l before:from-muted before:to-transparent before:pointer-events-none",
        }}
        formatters={{ formatWeekdayName: (day) => weekdays[day.getDay()]! }}
        classNames={{
          root: "min-h-0 overflow-y-auto overscroll-contain pb-4 [scrollbar-width:none] md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden",
          months: "relative grid gap-6",
          nav: "pointer-events-none absolute inset-x-0 top-0 flex justify-end gap-1 md:justify-between",
          button_next: navButton,
          button_previous: navButton,
          chevron: "size-5 fill-current",
          month_caption: "leading-9 font-bold capitalize md:text-center",
          weekdays: "max-md:sr-only",
          month_grid:
            "mt-2 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5 text-sm tabular-nums",
          weekday: "h-8 text-xs text-muted-foreground",
          hidden: "invisible",
          day: "p-0 text-center font-bold",
          day_button:
            "mx-auto grid aspect-square w-full max-w-12 place-items-center rounded-full enabled:hover:ring-1 enabled:hover:ring-foreground enabled:hover:ring-inset",
          disabled: "opacity-25",
          today: "underline underline-offset-4",
          selected: endPoint,
          range_start:
            from !== to
              ? "bg-linear-to-r from-transparent from-50% to-muted to-50%"
              : "",
          range_end:
            from !== to
              ? "bg-linear-to-l from-transparent from-50% to-muted to-50%"
              : "",
          range_middle:
            "bg-muted [&_button]:bg-transparent! [&_button]:text-foreground!",
        }}
      />
    </div>
  )
}
