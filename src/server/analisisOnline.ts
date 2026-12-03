// WEB PARA CONSUMIDORA: de las respuestas del test y la foto analizada al resultado completo (rutinas, lectura e informe atlas).
// Lo usan el análisis de pago (src/app/piel/acciones.ts) y el informe de ejemplo.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Respuestas } from '@/lib/cuestionario'
import type { ResultadoFoto } from '@/server/analisisPiel'
import { conFoto } from '@/server/respuestasCliente'
import { conReglasFoto as reglasOnline } from '@/server/reglasFotoOnline'
import { calcularRutinasOnline } from '@/server/rutinasOnline'
import { construirLectura, type Lectura } from '@/server/lectura'
import { datosAtlas } from '@/server/atlasOnline'
import ejemplo from '@/app/demo/resultados/datos.json'

/** Lo que la persona eligió tratar primero va delante en objetivos e ingredientes (Hugo, 30/11) */
function conPrioridad(foto: Lectura, elegida: Lectura, a: ResultadoFoto, prioridad: string[]): Lectura {
  if (!prioridad.length) return foto
  const nota = (k: string) => (a.ui?.[k] != null ? Math.round(a.ui[k]) : null)
  const primero = prioridad.map((k) => foto.objetivos.find((o) => o.aspecto === k) ?? { ...elegida.objetivos.find((o) => o.aspecto === k)!, nota: nota(k) }).filter((o) => o && o.aspecto)
  const objetivos = [...primero, ...foto.objetivos.filter((o) => !prioridad.includes(o.aspecto))].slice(0, 3)
  const nombres = new Set(primero.map((o) => o.nombre))
  const todos = [...foto.ingredientes, ...elegida.ingredientes.filter((g) => !foto.ingredientes.some((x) => x.nombre === g.nombre))]
  const peso = (g: Lectura['ingredientes'][number]) => (g.ahora ? 0 : 2) + (g.para.some((x) => nombres.has(x)) ? 0 : 1)
  const ingredientes = todos.map((g, i) => ({ g, i })).sort((x, y) => peso(x.g) - peso(y.g) || x.i - y.i).map((x) => x.g)
  return { ...foto, objetivos, ingredientes }
}

export function resultadoOnline(r: Respuestas, a: ResultadoFoto) {
  conFoto(r, a, reglasOnline)
  const rutinas = calcularRutinasOnline(r)
  const lectura = conPrioridad(construirLectura(a, [], rutinas, r), construirLectura(null, r.prioridad ?? [], rutinas, r), a, r.prioridad ?? [])
  const atlas = datosAtlas(a, rutinas, lectura, Array.isArray(r.prioridad) ? r.prioridad : [])
  return { id: null, codigo: null, anterior: null, rutinas: rutinas as Record<string, unknown>, foto: a, lectura, respuestas: r, atlas }
}

/** Foto de ejemplo ya analizada (cara generada con IA): no gasta unidades de Perfect Corp */
export function fotoEjemplo(): ResultadoFoto {
  const e = ejemplo as any
  const puntuaciones = Object.fromEntries(Object.entries(e.foto.ui as Record<string, number>).map(([k, v]) => [k, 100 - v]))
  return { ...e.foto, puntuaciones } as ResultadoFoto
}

/** Informe de ejemplo de la web: mujer de 35 a 44 años con manchas de sol y líneas finas, piel algo reactiva */
export function resultadoEjemplo() {
  const r: Respuestas = {
    edad_tramo: '35-44', edad: '25-39', sexo: 'mujer', prioridad: ['manchas', 'arrugas'], preocupa: ['manchas', 'arrugas'], manchas: ['sol'], lineas: 'reposo',
    reactiva: 'a_veces', sienta: ['perfume'], embarazo: 'no', lactancia: 'no', receta: 'no', procedimiento: undefined,
    retinoide_exp: 'nunca', fototipo: 'III', textura: 'media', piel: 'normal', kiosko: false,
  }
  return resultadoOnline(r, fotoEjemplo())
}
