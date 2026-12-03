import type { Metadata, Viewport } from 'next'
import { Ejemplo } from './Ejemplo'
import { resultadoEjemplo } from '@/server/analisisOnline'

export const metadata: Metadata = { title: 'Hugo’s Skin Read · Informe de ejemplo', description: 'Así es el informe que recibes: tu piel, tus ingredientes, tu rutina y tu antes y después.' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' }

// Resultado de verdad del motor de la web (test de ejemplo + foto de ejemplo ya analizada): no gasta unidades
export default function Pagina() {
  return <Ejemplo res={resultadoEjemplo()} />
}
