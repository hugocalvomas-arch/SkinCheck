import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// El test online (antes /piel) es un producto aparte desde el 10/12/2026: glasseo, en su propio repositorio y proyecto de Vercel
const WEB_GLASSEO = 'https://hugos-skin-read.vercel.app'

// Refresca la sesión de Supabase y protege /app
export async function proxy(request: NextRequest) {
  const ruta = request.nextUrl.pathname
  if (ruta === '/piel' || ruta.startsWith('/piel/')) return NextResponse.redirect(new URL((ruta.slice(5) || '/') + request.nextUrl.search, WEB_GLASSEO), 308)
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )
  const { data } = await supabase.auth.getUser()
  if (!data.user && (request.nextUrl.pathname.startsWith('/app') || request.nextUrl.pathname.startsWith('/kiosko'))) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|mediapipe/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
