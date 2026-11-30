// WEB PARA CONSUMIDORA (copia sobre motorOnline). Puente entre la foto y el motor: aplica las reglas de la base de conocimiento.
// Además, lo que la persona elige tratar primero (Hugo, 30/11) pasa delante de todo lo que mide la foto.
// Solo en el servidor: las reglas no llegan al navegador.
/* eslint-disable @typescript-eslint/no-require-imports */
import type { Respuestas } from '@/lib/cuestionario'
import type { ResultadoFoto } from '@/server/analisisPiel'
import { UMBRALES_POR_DEFECTO } from '@/server/analisisPiel'
const { aplicarAlMotor, notasDe } = require('./motorOnline/reglasFoto.js')
const PROBLEMA_DE: Record<string, string> = Object.fromEntries(UMBRALES_POR_DEFECTO.map((u) => [u.aspecto, u.problema]))

export function conReglasFoto(r: Respuestas, foto: ResultadoFoto, fijarPiel = true) {
  const rf = aplicarAlMotor(r, notasDe(foto), { fijarPiel })
  // Prioridades elegidas: su problema entra aunque la foto lo vea bien, y va primero (la primera elegida, delante)
  const elegidas: string[] = Array.isArray(r.prioridad) ? r.prioridad : []
  const pf: Record<string, number> = { ...(r.prioridad_foto ?? {}) }
  elegidas.forEach((a, i) => {
    const ps = Object.entries<string>(r.aspecto_problema ?? {}).filter(([, x]) => x === a).map(([k]) => k)   // aspecto_problema: problema → aspecto
    const p = ps[0] ?? PROBLEMA_DE[a]
    if (!p) return
    if (!(r.problemas_extra ?? []).includes(p)) r.problemas_extra = [...(r.problemas_extra ?? []), p]
    pf[p] = 1000 * (elegidas.length - i) + (pf[p] ?? 0)
  })
  r.prioridad_foto = pf
  return rf
}
