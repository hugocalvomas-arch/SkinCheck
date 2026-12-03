import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { Recorrido } from './Recorrido'

export const metadata: Metadata = { title: 'Tu análisis de piel · Hugo’s Skin Read', robots: { index: false, follow: false } }
// el análisis de la foto tarda entre 15 y 60 segundos
export const maxDuration = 90

async function Contenido({ searchParams }: { searchParams: Promise<{ pago?: string }> }) {
  const { pago } = await searchParams
  if (!pago) redirect('/piel')
  return <Recorrido sesion={pago} />
}

export default function Pagina({ searchParams }: { searchParams: Promise<{ pago?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  )
}
