'use server'
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import { analizarFoto, type ResultadoFoto } from '@/server/analisisPiel'
import { limpiarOnline } from '@/lib/testOnline'
import type { Respuestas } from '@/lib/cuestionario'
import { construirLectura } from '@/server/lectura'
import { fotoEjemplo, resultadoOnline } from '@/server/analisisOnline'
import { crearInformePdf } from '@/server/informePdf'
import { registroConsentimiento } from '@/lib/privacidad'
import { textosConsulta } from '@/app/kiosko/[id]/consultas'
import { crearPago, esPrueba, INTENTOS_POR_PAGO, pagoActivo, pagoHecho } from '@/server/pagoOnline'

// Web para consumidora (Hugo, 30/11): paga (precio en pagoOnline.ts), hace la foto con su móvil y recibe el informe y la rutina.
// No se guarda nada de la persona: ni foto, ni respuestas, ni puntuaciones. Solo la referencia del pago y los intentos.

/** Botón «Empezar»: lleva al pago de Stripe. */
export async function empezarPago() {
  if (!pagoActivo()) redirect('/piel?pago=no_activo')
  const h = await headers()
  const origen = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`
  let url: string
  try {
    url = await crearPago(origen)
  } catch (e) {
    console.error('[pago online]', (e as Error).message)
    redirect('/piel?pago=error')
  }
  redirect(url)
}

/** Estado del pago al volver de Stripe: si está pagado y cuántos intentos quedan. */
export async function estadoPago(sesion: string): Promise<{ pagado: boolean; quedan: number }> {
  if (esPrueba(sesion)) return { pagado: true, quedan: INTENTOS_POR_PAGO }
  if (!(await pagoHecho(sesion))) return { pagado: false, quedan: 0 }
  const sb = await supabaseServer()
  const { data } = await sb.rpc('usos_pedido_online', { p_sesion: sesion })
  return { pagado: true, quedan: Math.max(0, INTENTOS_POR_PAGO - Number(data ?? 0)) }
}

// Hugo, 30/11: primero la foto y, según la puntuación, unas preguntas u otras. Por eso son dos pasos:
// 1) fotoOnline analiza la foto y la devuelve firmada; 2) rutinaOnline recibe las respuestas y la foto firmada.
// No se guarda nada entre los dos: la firma impide que el navegador cambie las notas de la foto.
const SECRETO = () => process.env.FIRMA_ONLINE || process.env.STRIPE_SECRET_KEY || process.env.PERFECTCORP_API_KEY || 'prueba-local'
const firmar = (sesion: string, a: unknown) => createHmac('sha256', SECRETO()).update(sesion + '|' + JSON.stringify(a)).digest('hex')

/** Paso 1: comprueba el pago, gasta un intento y analiza la foto. */
export async function fotoOnline(sesion: string, foto: string, acepta: boolean, edadTramo: string) {
  // Embarazo y tratamientos médicos son datos de salud (art. 9 RGPD): sin permiso expreso no se trata nada
  if (acepta !== true) return { error: 'Necesitamos tu permiso para analizar la foto.' }
  if (edadTramo === '-14') return { error: 'Con menos de 14 años no damos rutina.' }
  if (!foto || foto.length > 6_000_000) return { error: 'La foto no es válida o es demasiado grande. Vuelve a hacerla.' }
  let a: ResultadoFoto
  if (esPrueba(sesion)) {
    // Prueba en local: la foto de ejemplo ya analizada (sin pagar y sin gastar unidades); el test y el motor son los de verdad
    a = fotoEjemplo()
  } else {
    // El pago se comprueba ANTES de gastar unidades de Perfect Corp, y cada intento cuenta
    if (!(await pagoHecho(sesion))) return { error: 'No encontramos tu pago. Si has pagado, escríbenos y lo revisamos.' }
    const sb = await supabaseServer()
    const { data, error } = await sb.rpc('usar_pedido_online', { p_sesion: sesion })
    if (error) return { error: 'No hemos podido comprobar tu pago. Inténtalo en un momento.' }
    const usos = Number(data)
    if (usos > INTENTOS_POR_PAGO) return { error: 'Ya has usado los intentos de este pago. Si la foto no ha salido bien, escríbenos y lo revisamos.' }
    const x = await analizarFoto(foto)
    if ('error' in x) return { error: x.error, quedan: Math.max(0, INTENTOS_POR_PAGO - usos) }
    a = x
  }
  return { foto: a, firma: firmar(sesion, a), prueba: esPrueba(sesion) }
}

/** Paso 2: con las respuestas del test (que dependen de la foto), la rutina, la lectura y el informe. */
export async function rutinaOnline(sesion: string, respuestas: Respuestas, a: ResultadoFoto, firma: string) {
  const esperada = Buffer.from(firmar(sesion, a)), dada = Buffer.from(String(firma ?? ''))
  if (esperada.length !== dada.length || !timingSafeEqual(esperada, dada)) return { error: 'El análisis no es válido. Vuelve a empezar desde el enlace de tu pago.' }
  // Solo respuestas de preguntas visibles y con opciones que existen (nada de texto libre)
  const limpias = limpiarOnline(respuestas ?? {}, a.ui)
  if (!limpias) return { error: 'Faltan preguntas por contestar. Vuelve atrás y revísalas.' }
  if (limpias.edad === '-14') return { error: 'Con menos de 14 años no damos rutina.' }
  const r: Respuestas = {
    ...limpias,
    // «No lo sé» = sin fototipo; tratamiento en consulta solo si lo hubo
    fototipo: limpias.fototipo && limpias.fototipo !== 'nd' ? limpias.fototipo : undefined,
    procedimiento: limpias.procedimiento && limpias.procedimiento !== 'no' ? limpias.procedimiento : undefined,
    lactancia: limpias.embarazo === 'lactancia' ? 'si' : 'no',
    retinoide_exp: limpias.retinoide_exp ?? 'nunca',
    piel: 'normal',   // lo decide la foto (conFoto)
    kiosko: false,
    consentimiento: registroConsentimiento(true, 'online'),
  }
  return { ...resultadoOnline(r, a), prueba: esPrueba(sesion) }
}

// El PDF descarga las imágenes del análisis: solo se aceptan https a nombres de dominio públicos
// (nada de IPs ni localhost), porque estos datos vuelven del navegador.
const urlSegura = (u: unknown) => {
  try { const x = new URL(String(u)); return x.protocol === 'https:' && !/^(localhost|[\d.]+|\[.*\])$/.test(x.hostname) && x.hostname.includes('.') } catch { return false }
}
function limpiarFoto(f: any) {
  if (!f || typeof f !== 'object') return null
  const im = f.imagenes ?? {}
  return { ...f, imagenes: { ...im, marcas: (Array.isArray(im.marcas) ? im.marcas : []).filter(urlSegura), despues: urlSegura(im.despues) ? im.despues : undefined } }
}

/** Informe en PDF para descargar. Se genera con lo que tiene el navegador: no hay nada guardado en el servidor. */
export async function informeOnline(sesion: string, res: any, fotoCliente: string | null, nivel: string): Promise<{ pdf: string } | { error: string }> {
  if (!esPrueba(sesion) && !(await pagoHecho(sesion))) return { error: 'No encontramos tu pago.' }
  try {
    const rutinas = res?.rutinas
    const rutina = rutinas?.rutinas?.[nivel] ?? rutinas?.rutinas?.media
    const foto = limpiarFoto(res?.foto)
    const lectura = res?.lectura ?? construirLectura(foto, [], rutinas, res?.respuestas)
    const pdf = await crearInformePdf({ farmacia: 'Análisis online', foto, fotoCliente, lectura, rutina, avisos: rutina?.avisos ?? [], consultas: textosConsulta(rutinas?.derivacion), codigo: null, anterior: null })
    return { pdf: pdf.toString('base64') }
  } catch (e) {
    console.error('[informe online]', (e as Error).message)
    return { error: 'No hemos podido preparar el PDF. Inténtalo de nuevo.' }
  }
}
