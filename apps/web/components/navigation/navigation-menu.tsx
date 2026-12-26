import Link from "next/link"
import { useState } from "react"
import { feedPaths } from "@/lib/public-search"
import { Popover } from "@base-ui/react/popover"
import { CircleHelp, Menu, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { ModeIcon } from "./mode-tabs"

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme()
  const iconSize = compact ? 19 : 17
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={
        compact
          ? "grid size-11 place-items-center rounded-full text-foreground hover:bg-muted"
          : "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
      }
    >
      {/* CSS knows the saved theme before React hydrates the mobile dock. */}
      <Moon size={iconSize} className="dark:hidden" aria-hidden />
      <Sun size={iconSize} className="hidden dark:block" aria-hidden />
      <span className={compact ? "sr-only" : undefined}>
        <span className="dark:hidden">Modo oscuro</span>
        <span className="hidden dark:inline">Modo claro</span>
      </span>
    </button>
  )
}

export function NavigationMenu() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label="Menú"
        className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-muted aria-expanded:bg-track"
      >
        <Menu size={19} aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        {/* Match the fixed navbar so scrolling the document cannot move the popup. */}
        <Popover.Positioner
          positionMethod="fixed"
          align="end"
          sideOffset={14}
          className="z-50"
        >
          <Popover.Popup
            aria-label="Menú de BeKampus"
            className="max-h-(--available-height) w-68 max-w-[calc(100vw-2rem)] origin-(--transform-origin) overflow-y-auto rounded-2xl border bg-popover p-3 text-sm text-popover-foreground shadow-menu data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-safe:transition-[opacity,scale] [&_a]:block [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-2 [&_a:hover]:bg-muted [&_hr]:mx-3 [&_hr]:my-2"
          >
            <ThemeToggle />
            <details>
              <summary className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted">
                <CircleHelp size={17} aria-hidden />
                Ayuda para buscar
              </summary>
              <p className="px-3 py-2 text-muted-foreground">
                Escribe una palabra clave, elige una fecha o un tipo de
                comunidad y selecciona un lugar de la lista. Todos los campos
                son opcionales.
              </p>
            </details>
            <hr />
            <Link onNavigate={close} href={feedPaths.communities}>
              <span className="flex items-center gap-2">
                <span>
                  <strong>Descubre comunidades</strong>
                  <span className="block text-muted-foreground">
                    Encuentra grupos que compartan tus intereses.
                  </span>
                </span>
                <ModeIcon mode="communities" className="size-12" />
              </span>
            </Link>
            <hr />
            <Link onNavigate={close} href={feedPaths.all}>
              Explorar todo
            </Link>
            <Link onNavigate={close} href={feedPaths.events}>
              Próximos eventos
            </Link>
            <Link onNavigate={close} href={feedPaths.communities}>
              Comunidades
            </Link>
            <hr />
            <button disabled className="px-3 py-2 text-muted-foreground">
              Ingresar o registrarse
            </button>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
