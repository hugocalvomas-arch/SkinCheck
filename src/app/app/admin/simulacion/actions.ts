'use server'
import { usuarioActual } from '@/lib/auth'
import { simularFuerzas } from '@/server/analisisPiel'

export async function calibrar(foto: string, aspectos: string[], fuerzas: number[]) {
  const { esAdmin } = await usuarioActual()
  if (!esAdmin) return { error: 'Solo administración.' }
  if (!/^[A-Za-z0-9+/=]+$/.test(foto) || foto.length > 4_000_000) return { error: 'Foto no válida.' }
  const f = fuerzas.map(Number).filter((x) => x > 0 && x <= 1)
  return simularFuerzas(foto, aspectos, f)
}
