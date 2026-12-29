import type { Metadata, Viewport } from "next"
import { Geist_Mono, Lato } from "next/font/google"

import "./globals.css"
import { cn } from "@workspace/ui/lib/utils"

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#ffffff",
}

export const metadata: Metadata = {
  title: "BeKampus",
  description:
    "Descubre eventos y comunidades en la Universidad Nacional de Colombia, sede Bogotá.",
}

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  preload: false,
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={cn(
        "antialiased scheme-light has-[dialog[data-navigation-drawer][open]]:overflow-hidden has-[dialog[data-navigation-drawer][open]]:overscroll-none",
        fontMono.variable,
        "font-sans",
        lato.variable
      )}
    >
      <body className="has-[dialog[data-navigation-drawer][open]]:overflow-hidden">
        {children}
      </body>
    </html>
  )
}
