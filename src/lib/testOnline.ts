// Test de la web para consumidora, pensado para quien llega desde TikTok buscando respuestas (Hugo, 30/11).
// Orden (como Olay Skin Advisor, Skin360 o No7): edad (menores de 14 fuera) → foto → sus 11 notas → elige qué tratar
// primero entre sus resultados → preguntas solo de eso + seguridad + presupuesto → ingredientes y rutina en ese orden.
// Las preguntas de detalle son las del mostrador (cuestionario.ts, las que el motor sabe leer).
// No se pregunta el tipo de piel (lo mide la foto) ni «qué te gustaría mejorar» (son las prioridades elegidas).
/* eslint-disable @typescript-eslint/no-explicit-any */
import { PREGUNTAS as MOSTRADOR, opciones as opcionesMostrador, type Pregunta, type Respuestas } from '@/lib/cuestionario'

export const EDAD_MOTOR: Record<string, string> = { '-14': '-14', '14-17': '14-17', '18-24': '18-24', '25-34': '25-39', '35-44': '25-39', '45-54': '40-49', '55-64': '50+', '65+': '50+' }
export const OPCIONES_EDAD: [string, string][] = [['-14', 'Menos de 14'], ['14-17', '14 a 17'], ['18-24', '18 a 24'], ['25-34', '25 a 34'], ['35-44', '35 a 44'], ['45-54', '45 a 54'], ['55-64', '55 a 64'], ['65+', '65 o más']]

/** Aspecto de la foto → opción de «qué te gustaría mejorar» del cuestionario (abre sus preguntas de detalle) */
const DE_FOTO: Record<string, string> = { acne: 'granos', brillo: 'brillo', poros: 'poros', manchas: 'manchas', tono: 'tono', ojeras: 'ojeras', arrugas: 'arrugas', firmeza: 'firmeza', textura: 'aspera', rojez: 'rojez', hidratacion: 'sequedad' }
export const NOMBRE_ASPECTO: Record<string, string> = { acne: 'Imperfecciones', brillo: 'Brillo', poros: 'Poros', manchas: 'Manchas', tono: 'Luminosidad', ojeras: 'Ojeras', arrugas: 'Arrugas', firmeza: 'Firmeza', textura: 'Textura', rojez: 'Rojeces', hidratacion: 'Hidratación' }
const BANDA = (v: number) => (v >= 75 ? 'Bien' : v >= 50 ? 'Leve' : v >= 30 ? 'Moderado' : 'Marcado')
export const MAX_PRIORIDADES = 2

/** Aspectos de la foto de peor a mejor (los que están bien, al final) */
export const ordenFoto = (ui: Record<string, number> | null | undefined) => Object.entries(ui ?? {}).filter(([a]) => DE_FOTO[a]).sort((a, b) => a[1] - b[1])
/** Prioridades que vienen marcadas: las dos notas más bajas */
export const prioridadesSugeridas = (ui: Record<string, number> | null | undefined) => ordenFoto(ui).slice(0, MAX_PRIORIDADES).map(([a]) => a)

// Hugo, 30/11: foto → notas → la persona elige qué tratar primero entre sus resultados → preguntas solo de eso
export const PRIORIDAD: Pregunta & { max: number } = {
  id: 'prioridad', bloque: 'Tus prioridades', multi: true, max: MAX_PRIORIDADES,
  t: '¿Qué quieres tratar primero?',
  nota: 'Te hemos marcado tus dos notas más bajas. Puedes cambiarlas: elige una o dos. Tu rutina se ordenará según lo que elijas.',
  ops: (r: Respuestas) => ordenFoto(r._notas).map(([a, v]) => [a, NOMBRE_ASPECTO[a], `Tu nota: ${Math.round(v)} · ${BANDA(v)}`]),
}

export const PRESUPUESTO: Pregunta = {
  id: 'presupuesto', bloque: 'Cómo lo quieres', t: '¿Cuánto quieres gastarte en tu rutina?',
  nota: 'Sin contar el protector solar. Te damos la mejor rutina que cabe, y si un paso no cabe, te decimos cuál dejar para más adelante.',
  ops: [['bajo', 'Hasta 30 €'], ['medio', 'Entre 30 y 60 €'], ['alto', 'Me da igual, quiero la mejor']],
}

const FUERA = new Set(['edad', 'piel', 'preocupa'])
export const PREGUNTAS_ONLINE: Pregunta[] = [PRIORIDAD as Pregunta].concat(MOSTRADOR.filter((q) => !FUERA.has(q.id)))
  .map((q) => (q.id === 'fototipo' ? { ...q, ops: (q.ops as any[]).concat([['nd', 'No lo sé']]) } : q))
  .concat([PRESUPUESTO])

export const BLOQUES_ONLINE = [...new Set(PREGUNTAS_ONLINE.map((q) => q.bloque))]
export const opcionesOnline = (q: Pregunta, r: Respuestas) => opcionesMostrador(q, r)

/** Respuestas con lo que el motor y las condiciones leen: tramo de edad del motor y «qué mejorar» = las prioridades elegidas */
export function completar(r: Respuestas): Respuestas {
  const preocupa = (Array.isArray(r.prioridad) ? r.prioridad : []).map((a: string) => DE_FOTO[a]).filter(Boolean)
  return { ...r, edad: EDAD_MOTOR[r.edad_tramo] ?? r.edad, preocupa: preocupa.length ? preocupa : ['nada'] }
}
export const visiblesOnline = (r: Respuestas) => { const c = completar(r); return PREGUNTAS_ONLINE.filter((q) => !q.cond || q.cond(c)) }

/**
 * Deja solo respuestas de preguntas visibles y con valores que existen en sus opciones (nada de texto libre).
 * `ui`: las notas de la foto, ya comprobadas en el servidor (las opciones de prioridad salen de ellas).
 */
export function limpiarOnline(r0: Respuestas, ui: Record<string, number> | null | undefined): Respuestas | null {
  if (!EDAD_MOTOR[r0.edad_tramo]) return null
  const base: Respuestas = { edad_tramo: r0.edad_tramo, _notas: ui ?? {} }
  const r = completar({ ...r0, ...base })
  const out: Respuestas = { ...base }
  for (const q of visiblesOnline(r)) {
    const validos = new Set(opcionesOnline(q, r).map((o) => String(o[0])))
    const v = r[q.id]
    if (q.multi) {
      if (!Array.isArray(v) || !v.length || v.some((x) => !validos.has(String(x)))) return null
      if (q.id === 'prioridad' && v.length > MAX_PRIORIDADES) return null
      out[q.id] = v.includes('nada') ? ['nada'] : [...new Set(v.map(String))]
    } else {
      if (!validos.has(String(v))) return null
      out[q.id] = String(v)
    }
  }
  const c = completar(out)
  delete c._notas
  return c
}
