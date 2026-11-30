// WEB PARA CONSUMIDORA: de las respuestas del test y la foto analizada al resultado completo (rutinas, lectura e informe atlas).
// Lo usan el análisis de pago (src/app/piel/acciones.ts) y el informe de ejemplo.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Respuestas } from '@/lib/cuestionario'
import type { ResultadoFoto } from '@/server/analisisPiel'
import { conFoto } from '@/server/respuestasCliente'
import { conReglasFoto as reglasOnline } from '@/server/reglasFotoOnline'
import { calcularRutinasOnline } from '@/server/rutinasOnline'
import { construirLectura } from '@/server/lectura'
import { datosAtlas } from '@/server/atlasOnline'
import ejemplo from '@/app/demo/resultados/datos.json'

export function resultadoOnline(r: Respuestas, a: ResultadoFoto) {
  conFoto(r, a, reglasOnline)
  const rutinas = calcularRutinasOnline(r)
  const lectura = construirLectura(a, [], rutinas, r)
  const atlas = datosAtlas(a, rutinas, lectura)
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
    edad_tramo: '35-44', edad: '25-39', sexo: 'mujer', preocupa: ['manchas', 'arrugas'], manchas: ['sol'], lineas: 'reposo',
    reactiva: 'a_veces', sienta: ['perfume'], embarazo: 'no', lactancia: 'no', receta: 'no', procedimiento: undefined,
    retinoide_exp: 'nunca', fototipo: 'III', textura: 'media', piel: 'normal', kiosko: false,
  }
  return resultadoOnline(r, fotoEjemplo())
}
