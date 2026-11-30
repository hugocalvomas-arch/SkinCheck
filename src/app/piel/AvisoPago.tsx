'use client'
import { useSearchParams } from 'next/navigation'

// Vuelta desde el botón de pago cuando algo no ha ido bien
export function AvisoPago() {
  const p = useSearchParams().get('pago')
  if (p !== 'no_activo' && p !== 'error') return null
  return (
    <p role="alert" className="contenedor py-3 bg-aviso-suave text-aviso">
      {p === 'no_activo' ? 'Estamos terminando de activar los pagos. Mientras tanto, puedes ver un informe de ejemplo.' : 'No hemos podido abrir el pago. Inténtalo de nuevo en un momento.'}
    </p>
  )
}
