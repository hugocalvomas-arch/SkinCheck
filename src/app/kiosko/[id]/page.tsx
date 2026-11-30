import { Suspense } from 'react'
import { usuarioActual } from '@/lib/auth'
import { Kiosko } from './Kiosko'
import { recomiendaSinStock } from '@/server/ajustesFarmacia'

// el análisis de la foto tarda entre 15 y 60 segundos
export const maxDuration = 90

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { sb } = await usuarioActual()
  const { data: f } = await sb.from('farmacias').select('id, nombre').eq('id', id).maybeSingle()
  if (!f) return <p className="p-10">Este usuario no tiene acceso a esta farmacia.</p>
  // Sin stock (y sin «recomendar sin stock») el motor no tiene nada que recomendar: mejor avisar que enseñar una rutina vacía
  const [{ count }, sinStock] = await Promise.all([
    sb.from('stock').select('producto_id', { count: 'exact', head: true }).eq('farmacia_id', f.id).gt('unidades', 0),
    recomiendaSinStock(sb, f.id),
  ])
  if (!count && !sinStock)
    return (
      <main className="min-h-dvh grid place-items-center p-10">
        <div className="max-w-lg grid gap-4 text-center">
          <h1 className="text-[2rem] leading-tight">{f.nombre} aún no tiene stock cargado</h1>
          <p className="text-gris">Sin productos en stock no podemos preparar ninguna rutina. Sube el stock de la farmacia y vuelve a abrir el modo iPad.</p>
          <a href={`/app/f/${f.id}/stock`} className="btn justify-self-center">Subir el stock</a>
        </div>
      </main>
    )
  return <Kiosko farmaciaId={f.id} farmacia={f.nombre} precio="9,99 €" emailActivo={!!process.env.RESEND_API_KEY && !!process.env.INFORME_REMITENTE} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Contenido params={params} />
    </Suspense>
  )
}
