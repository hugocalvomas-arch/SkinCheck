import type { Metadata, Viewport } from 'next'
import { Ejemplo } from './Ejemplo'

export const metadata: Metadata = { title: 'SkinRead · Informe de ejemplo', description: 'Así es el informe que recibes: tu piel, tus ingredientes, tu rutina y tu antes y después.' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' }

export default function Pagina() {
  return <Ejemplo />
}
