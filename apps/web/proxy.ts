import { type NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/proxy"

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|navigation/.*\\.json$|search/suggestions/?$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
