// Respuestas que lee el motor a partir de las preguntas de seguridad y de la foto.
// Las comparten el iPad de la farmacia y la web para consumidora, para que las dos den la misma rutina.
import type { Respuestas } from '@/lib/cuestionario'
import type { ResultadoFoto } from '@/server/analisisPiel'
import { UMBRALES_POR_DEFECTO } from '@/server/analisisPiel'
import { conReglasFoto } from '@/server/reglasFoto'
import type { Consentimiento } from '@/lib/privacidad'

export type Seguridad = { edad: string; sexo: 'mujer' | 'hombre' | 'nd'; embarazo: 'embarazo' | 'lactancia' | 'no'; receta: 'si' | 'no'; reactiva: 'nunca' | 'a_veces' | 'siempre'; retinoide?: 'nunca' | 'reciente' | 'tolera'
  // Hito 1 (Hugo, 27/11): fototipo declarado (nunca deducido de la foto) y tratamiento en consulta en las últimas 2 semanas
  fototipo?: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'nd'
  procedimiento?: 'no' | 'peeling' | 'laser' | 'microagujas' | 'limpieza' | 'otro'
  procedimiento_cuando?: 'semana' | 'dos_semanas' }

const EDAD_MOTOR: Record<string, string> = { '25-34': '25-39', '35-44': '25-39', '45-54': '40-49', '55+': '50+', '55-64': '50+', '65+': '50+' }
const PROBLEMA_DE: Record<string, string> = Object.fromEntries(UMBRALES_POR_DEFECTO.map((u) => [u.aspecto, u.problema]))

/** Respuestas del motor de Hugo. Lo que no se pregunta va con el valor más prudente. */
export function respuestasDeSeguridad(s: Seguridad, consentimiento: Consentimiento, kiosko = true): Respuestas {
  return {
    // Se pregunta en tramos de 10 años (decisión de Hugo, 24/11); el motor sigue con sus tramos.
    // 35-44 va con 25-39, el tramo más prudente (sin retinoide preventivo ni poro por flacidez).
    edad: EDAD_MOTOR[s.edad] ?? s.edad,
    edad_tramo: s.edad,
    sexo: s.sexo ?? 'nd', // la API de piel no detecta el sexo: se pregunta
    // Embarazo y lactancia van por separado: el motor mantiene los vetos prudentes en los dos y cambia los avisos
    embarazo: s.sexo !== 'hombre' && (s.embarazo === 'embarazo' || s.embarazo === 'lactancia') ? 'si' : 'no',
    lactancia: s.sexo !== 'hombre' && s.embarazo === 'lactancia' ? 'si' : 'no',
    receta: s.receta,
    reactiva: s.reactiva,
    sienta: ['nada'],
    retinoide_exp: s.retinoide === 'reciente' || s.retinoide === 'tolera' ? s.retinoide : 'nunca',   // sin respuesta, lo prudente: empezar por abajo
    // Hito 1 (Hugo, 27/11): solo el fototipo que declara la clienta; antes iba siempre «III». «No lo sé» = sin fototipo
    fototipo: s.fototipo && s.fototipo !== 'nd' ? s.fototipo : undefined,
    procedimiento: s.procedimiento && s.procedimiento !== 'no' ? s.procedimiento : undefined,
    procedimiento_cuando: s.procedimiento && s.procedimiento !== 'no' ? s.procedimiento_cuando : undefined,
    textura: 'igual',
    preocupa: ['nada'],
    piel: 'normal',
    kiosko,
    consentimiento,
  } as Respuestas
}

/** Afina el tipo de piel y los problemas con la foto analizada. */
export function conFoto(r: Respuestas, a: ResultadoFoto, reglas: (r: Respuestas, a: ResultadoFoto) => unknown = conReglasFoto) {
  // Tipo de piel por defecto a partir de la intensidad; las reglas de la foto lo afinan si cruzan brillo e hidratación
  const p = a.puntuaciones
  r.piel = (p.brillo ?? 0) >= 50 ? 'brillo_total' : (p.brillo ?? 0) >= 35 ? 'brillo_T' : (p.hidratacion ?? 0) >= 50 ? 'tirante' : 'normal'
  // Hugo, 30/11: si Perfect Corp da el tipo de piel, ese es el punto de partida. Las reglas de la foto pueden afinarlo después
  const PIEL: Record<string, Respuestas['piel']> = { grasa: 'brillo_total', mixta: 'brillo_T', seca: 'tirante', normal: 'normal' }
  if (a.tipo_piel?.cara && PIEL[a.tipo_piel.cara]) r.piel = PIEL[a.tipo_piel.cara]
  reglas(r, a)
}

/** Sin foto: lo que la persona dice que quiere mejorar. */
export function conObjetivos(r: Respuestas, mejorar: string[]) {
  r.problemas_extra = [...new Set(mejorar.map((a) => PROBLEMA_DE[a]).filter(Boolean))]
  if (mejorar.includes('brillo')) r.piel = 'brillo_T'
  else if (mejorar.includes('hidratacion')) r.piel = 'tirante'
}
