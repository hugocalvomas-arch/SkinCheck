'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Logo } from '@/components/Logo'
import { Estilos } from '@/app/kiosko/[id]/Kiosko'
import { Informe } from '@/app/kiosko/[id]/Resultados'

// Informe de ejemplo con la cara generada con IA y resultados ya guardados: no gasta unidades del proveedor.
// El último paso enseña cómo se descarga, sin generar el PDF (no hay pago).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Ejemplo({ res }: { res: any }) {
  const router = useRouter()
  return (
    <div className="kiosko min-h-[100dvh] bg-papel text-tinta font-sans flex flex-col">
      <Estilos />
      <header className="h-14 shrink-0 flex items-center gap-3 px-4 md:px-10 border-b border-[var(--k-line)] bg-papel">
        <Link href="/piel" aria-label="Inicio"><Logo /></Link>
        <span className="hidden sm:inline text-sm text-[var(--k-muted)] pl-3 border-l border-[var(--k-line)]">Informe de ejemplo</span>
        <Link href="/piel" className="ml-auto text-sm text-[var(--k-accent)] underline underline-offset-4 whitespace-nowrap">Hacerme el mío</Link>
      </header>
      <main className="flex-1 flex">
        <Informe res={res} foto="/ejemplos/mapas/foto.webp" simulacion={{ antes: '/ejemplos/antes.jpg', despues: '/ejemplos/despues.jpg' }}
          farmacia="Hugo’s Skin Read" emailActivo={false} online={{ sesion: 'ejemplo' }} onFin={() => router.push('/piel')} />
      </main>
    </div>
  )
}
