'use server'
/* eslint-disable @typescript-eslint/no-explicit-any */
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import { calcularRutinas } from '@/server/rutinas'
import { analizarFoto, type ResultadoFoto } from '@/server/analisisPiel'
import { conFoto, respuestasDeSeguridad, type Seguridad } from '@/server/respuestasCliente'
import { construirLectura } from '@/server/lectura'
import { crearInformePdf } from '@/server/informePdf'
import { registroConsentimiento } from '@/lib/privacidad'
import { textosConsulta } from '@/app/kiosko/[id]/consultas'
import { crearPago, esPrueba, INTENTOS_POR_PAGO, pagoActivo, pagoHecho } from '@/server/pagoOnline'
import ejemplo from '@/app/demo/resultados/datos.json'

// Web para consumidora (Hugo, 30/11): paga 5 €, hace la foto con su móvil y recibe el informe y la rutina.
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

/** Productos del catálogo completo de farmacia: aquí no hay stock de nadie, así que nada va «bajo pedido». */
function sinBajoPedido(rutinas: any) {
  for (const n of Object.values(rutinas?.rutinas ?? {}) as any[])
    for (const p of n.productos ?? []) { p.bajo_pedido = false; for (const e of p.empate ?? []) e.bajo_pedido = false }
  if (rutinas && typeof rutinas === 'object') rutinas.sin_stock = false
  return rutinas
}

export async function analizarOnline(sesion: string, s: Seguridad, foto: string, acepta: boolean) {
  // Embarazo y tratamientos médicos son datos de salud (art. 9 RGPD): sin permiso expreso no se trata nada
  if (acepta !== true) return { error: 'Necesitamos tu permiso para analizar la foto.' }
  if (!foto || foto.length > 6_000_000) return { error: 'La foto no es válida o es demasiado grande. Vuelve a hacerla.' }

  // Prueba en local: datos de ejemplo, sin pagar y sin gastar unidades
  if (esPrueba(sesion)) {
    const e = ejemplo as any
    // El ejemplo solo trae las notas de Perfect Corp (ui); el PDF también lee la intensidad (100 − nota)
    const puntuaciones = Object.fromEntries(Object.entries(e.foto.ui as Record<string, number>).map(([k, v]) => [k, 100 - v]))
    return { ...e, foto: { ...e.foto, puntuaciones }, id: null, codigo: null, anterior: null, prueba: true }
  }

  // El pago se comprueba ANTES de gastar unidades de Perfect Corp, y cada intento cuenta
  if (!(await pagoHecho(sesion))) return { error: 'No encontramos tu pago. Si has pagado, escríbenos y lo revisamos.' }
  const sb = await supabaseServer()
  const { data: usos, error } = await sb.rpc('usar_pedido_online', { p_sesion: sesion })
  if (error) return { error: 'No hemos podido comprobar tu pago. Inténtalo en un momento.' }
  if (Number(usos) > INTENTOS_POR_PAGO) return { error: 'Ya has usado los intentos de este pago. Si la foto no ha salido bien, escríbenos y lo revisamos.' }

  const r = respuestasDeSeguridad(s, registroConsentimiento(true, 'online'), false)
  const a = await analizarFoto(foto)
  if ('error' in a) return { error: a.error, quedan: Math.max(0, INTENTOS_POR_PAGO - Number(usos)) }
  conFoto(r, a)
  const rutinas = sinBajoPedido(calcularRutinas(r, [], true))
  const lectura = construirLectura(a, [], rutinas, r)
  return { id: null, codigo: null, anterior: null, rutinas: rutinas as Record<string, unknown>, foto: a as ResultadoFoto, lectura, respuestas: r }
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
