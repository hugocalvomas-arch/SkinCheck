import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Web para consumidora en su propio subdominio (Hugo, 30/11): la portada es /piel y no se enseña la parte de farmacias
const HOSTS_CONSUMIDORA = ['skinanalysis.hugosbeautyproject.com']

// Refresca la sesión de Supabase y protege /app
export async function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').split(':')[0].toLowerCase()
  if (HOSTS_CONSUMIDORA.includes(host)) {
    const ruta = request.nextUrl.pathname
    if (ruta === '/') { const url = request.nextUrl.clone(); url.pathname = '/piel'; return NextResponse.rewrite(url) }
    if (ruta.startsWith('/app') || ruta.startsWith('/kiosko') || ruta === '/login') { const url = request.nextUrl.clone(); url.pathname = '/'; url.search = ''; return NextResponse.redirect(url) }
  }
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
