// Test de la web para consumidora (Hugo, 30/11: «el test puede ser más concreto»).
// Son las preguntas completas del mostrador (cuestionario.ts, las que el motor sabe leer) con dos cambios:
//  · la edad va en tramos de 10 años, como en el iPad (el motor recibe su tramo en `edad` y el real en `edad_tramo`);
//  · no se pregunta el tipo de piel: lo mide la foto.
// La foto mide lo que se ve; el test aporta lo que la foto no ve: cómo son los granos, qué tipo de mancha, si pica,
// qué sienta mal, embarazo, tratamientos, retinoide, fototipo y la textura que gusta.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { PREGUNTAS as MOSTRADOR, opciones as opcionesMostrador, type Pregunta, type Respuestas } from '@/lib/cuestionario'

export const EDAD_MOTOR: Record<string, string> = { '-14': '-14', '14-17': '14-17', '18-24': '18-24', '25-34': '25-39', '35-44': '25-39', '45-54': '40-49', '55-64': '50+', '65+': '50+' }

const EDAD: Pregunta = {
  id: 'edad_tramo', bloque: 'Tú', t: 'Para empezar: ¿qué edad tienes?', nota: 'Algunos ingredientes dependen de la edad.',
  ops: [['-14', 'Menos de 14'], ['14-17', '14 a 17'], ['18-24', '18 a 24'], ['25-34', '25 a 34'], ['35-44', '35 a 44'], ['45-54', '45 a 54'], ['55-64', '55 a 64'], ['65+', '65 o más']],
}
const FUERA = new Set(['edad', 'piel'])
const NOTA_PREOCUPA = 'La foto lo mide igualmente. Esto nos dice qué te importa a ti, para ponerlo primero.'

export const PREGUNTAS_ONLINE: Pregunta[] = [EDAD].concat(
  MOSTRADOR.filter((q) => !FUERA.has(q.id)).map((q) => {
    if (q.id === 'preocupa') return { ...q, nota: NOTA_PREOCUPA }
    // «No lo sé» en el fototipo, como en el iPad: sin fototipo, el motor no lo usa
    if (q.id === 'fototipo') return { ...q, ops: (q.ops as any[]).concat([['nd', 'No lo sé']]) }
    return q
  }),
)

export const BLOQUES_ONLINE = [...new Set(PREGUNTAS_ONLINE.map((q) => q.bloque))]
export const opcionesOnline = (q: Pregunta, r: Respuestas) => opcionesMostrador(q, r)
export const visiblesOnline = (r: Respuestas) => PREGUNTAS_ONLINE.filter((q) => !q.cond || q.cond(r))
export const contestada = (q: Pregunta, r: Respuestas) => (q.multi ? (r[q.id] || []).length > 0 : r[q.id] != null && r[q.id] !== '')
export const pendientesOnline = (r: Respuestas) => visiblesOnline(r).filter((q) => !contestada(q, r))

/** Al cambiar la edad, el resto de preguntas lee el tramo del motor */
export function conEdad(r: Respuestas): Respuestas {
  return { ...r, edad: EDAD_MOTOR[r.edad_tramo] ?? r.edad }
}

/** Deja solo respuestas de preguntas visibles y con valores que existen en sus opciones (nada de texto libre) */
export function limpiarOnline(r0: Respuestas): Respuestas | null {
  const r = conEdad(r0)
  const out: Respuestas = {}
  for (const q of visiblesOnline(r)) {
    const validos = new Set(opcionesOnline(q, r).map((o) => String(o[0])))
    const v = r[q.id]
    if (q.multi) {
      if (!Array.isArray(v) || !v.length || v.some((x) => !validos.has(String(x)))) return null
      out[q.id] = v.includes('nada') ? ['nada'] : [...new Set(v.map(String))]
    } else {
      if (!validos.has(String(v))) return null
      out[q.id] = String(v)
    }
  }
  out.edad = EDAD_MOTOR[out.edad_tramo]
  return out
}
