// Análisis de la foto con Perfect Corp (YouCam AI API v2). Cambiar de proveedor = cambiar este archivo.
// La foto se envía al proveedor y no se guarda en Hugo’s Skin Read. Perfect Corp devuelve puntuaciones
// y enlaces a imágenes (cara con zonas marcadas y simulación del "después") que caducan en unas 2 horas.

export type Puntuaciones = Record<string, number> // aspecto -> 0..100 (más alto = más marcado)

export type ResultadoFoto = {
  puntuaciones: Puntuaciones
  /** ui_score original de Perfect Corp por aspecto (más alto = piel mejor) */
  ui: Record<string, number>
  edad_piel?: number
  /** Tipo de piel que mide Perfect Corp (por toda la cara y, si lo da, por zonas) */
  tipo_piel?: { cara?: TipoPiel; t?: TipoPiel; u?: TipoPiel }
  puntuacion_global?: number
  /** zonas: imagen con las marcas de cada aspecto (aspecto -> url), para enseñarlas por separado en el iPad */
  imagenes: { marcas: string[]; zonas?: Record<string, string>; despues?: string; caducan: string }
}

/** Aspecto de la foto -> problema del motor de Hugo, con el umbral por defecto (provisional, hay que calibrarlo). */
export const UMBRALES_POR_DEFECTO: { aspecto: string; problema: string; umbral: number }[] = [
  { aspecto: 'acne', problema: 'P02', umbral: 40 },
  { aspecto: 'poros', problema: 'P07', umbral: 40 },
  { aspecto: 'brillo', problema: 'P06', umbral: 40 },
  { aspecto: 'manchas', problema: 'P12', umbral: 40 },
  { aspecto: 'tono', problema: 'P14', umbral: 40 },
  { aspecto: 'arrugas', problema: 'P17', umbral: 40 },
  { aspecto: 'firmeza', problema: 'P19', umbral: 40 },
  { aspecto: 'textura', problema: 'P20', umbral: 40 },
  { aspecto: 'rojez', problema: 'P23', umbral: 40 },
  { aspecto: 'hidratacion', problema: 'P29', umbral: 40 },
  { aspecto: 'ojeras', problema: 'P15', umbral: 40 },
]

export const NOMBRE_ASPECTO: Record<string, string> = {
  acne: 'Granitos', poros: 'Poros', brillo: 'Brillo', manchas: 'Manchas', tono: 'Luminosidad', arrugas: 'Arrugas',
  firmeza: 'Firmeza', textura: 'Textura', rojez: 'Rojeces', hidratacion: 'Hidratación', ojeras: 'Ojeras', bolsas: 'Bolsas',
}

// aspecto -> clave de Perfect Corp en el análisis (SD) y en la simulación
const ANALISIS: Record<string, string> = {
  acne: 'acne', poros: 'pore', brillo: 'oiliness', manchas: 'age_spot', tono: 'radiance', arrugas: 'wrinkle',
  firmeza: 'firmness', textura: 'texture', rojez: 'redness', hidratacion: 'moisture', ojeras: 'dark_circle_v2',
  bolsas: 'eye_bag', // Hugo, 30/11: se mide y cuenta para el contorno de ojos
}
// Tipo de piel de Perfect Corp (Hugo, 30/11). No es una nota: es una clase (normal, grasa, seca, mixta), por toda la cara y por zonas T y U
const TIPO_PIEL = 'skin_type'
export type TipoPiel = 'normal' | 'grasa' | 'seca' | 'mixta'
const CLASE: [RegExp, TipoPiel][] = [[/combination|mixed/i, 'mixta'], [/oily/i, 'grasa'], [/dry/i, 'seca'], [/normal/i, 'normal']]
const SIMULACION: Record<string, string> = {
  acne: 'acne', poros: 'pores', brillo: 'oiliness', manchas: 'spots', tono: 'radiance', arrugas: 'wrinkle',
  textura: 'texture', rojez: 'redness', ojeras: 'dark_circle',
}

/**
 * Objetivos de la clienta a partir de la foto, del más marcado al menos.
 * Entran todos los que pasan su umbral y, si no llegan a 3, se completa con los siguientes más marcados
 * que no estén en "Bien" (intensidad 25 o más, es decir, nota de Perfect Corp de 75 o menos).
 * Así una piel joven sin nada marcado también recibe una rutina orientada a lo suyo.
 */
export function aspectosObjetivo(p: Puntuaciones, umbrales = UMBRALES_POR_DEFECTO, minimo = 3) {
  const orden = umbrales.filter((u) => p[u.aspecto] != null).sort((a, b) => (p[b.aspecto] ?? 0) - (p[a.aspecto] ?? 0))
  const fijos = orden.filter((u) => (p[u.aspecto] ?? 0) >= u.umbral)
  const extra = orden.filter((u) => !fijos.includes(u) && (p[u.aspecto] ?? 0) >= 25).slice(0, Math.max(0, minimo - fijos.length))
  return orden.filter((u) => fijos.includes(u) || extra.includes(u))
}

export function problemasDesdeFoto(p: Puntuaciones, umbrales = UMBRALES_POR_DEFECTO) {
  return [...new Set(aspectosObjetivo(p, umbrales).map((u) => u.problema))]
}

const BASE = 'https://yce-api-01.makeupar.com'
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

type Api = (ruta: string, init?: { method?: string; body?: unknown }) => Promise<any> // eslint-disable-line @typescript-eslint/no-explicit-any

function cliente(clave: string): Api {
  return async (ruta, init = {}) => {
    const res = await fetch(BASE + ruta, {
      method: init.method ?? 'GET',
      headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: 'no-store',
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) throw new ErrorProveedor(res.status, json?.error_code ?? json?.error ?? `HTTP ${res.status}`)
    return json
  }
}

class ErrorProveedor extends Error {
  constructor(public status: number, public codigo: string) { super(codigo) }
}

const MENSAJES: Record<string, string> = {
  error_no_face: 'No se ve ninguna cara en la foto. Repite la foto de frente.',
  error_src_face_too_small: 'La cara sale muy pequeña. Acércate más a la cámara.',
  error_src_face_out_of_bound: 'La cara se sale de la foto. Céntrala dentro del óvalo.',
  error_lighting_dark: 'Hay poca luz. Busca un sitio más iluminado y repite la foto.',
  error_pose: 'Mira de frente a la cámara y repite la foto.',
  error_below_min_image_size: 'La foto tiene poca resolución. Repite la foto.',
  CreditInsufficiency: 'Se han agotado las unidades del servicio de análisis. Avisa a la farmacia.',
  'Invalid API key': 'La clave del servicio de análisis no es válida.',
}
const mensaje = (codigo: string) => MENSAJES[codigo] ?? `No se ha podido analizar la foto (${codigo}). Repite la foto o sigue sin ella.`

async function subir(api: Api, jpeg: Buffer) {
  const r = await api('/s2s/v2.0/file', { method: 'POST', body: { files: [{ content_type: 'image/jpeg', file_name: 'foto.jpg', file_size: jpeg.length }] } })
  const f = r?.data?.files?.[0]
  const put = f?.requests?.[0]
  if (!f?.file_id || !put?.url) throw new ErrorProveedor(500, 'respuesta de subida inesperada')
  const res = await fetch(put.url, { method: put.method ?? 'PUT', headers: put.headers ?? { 'Content-Type': 'image/jpeg' }, body: new Uint8Array(jpeg) })
  if (!res.ok) throw new ErrorProveedor(res.status, 'error_upload')
  return f.file_id as string
}

async function esperarTarea(api: Api, ruta: string, limiteMs = 45_000) {
  const inicio = Date.now()
  let pausa = 1500
  while (Date.now() - inicio < limiteMs) {
    await espera(pausa)
    pausa = Math.min(pausa + 500, 3000)
    const r = await api(ruta)
    const d = r?.data ?? {}
    const estado = d.task_status ?? d.status
    if (estado === 'success') return d
    if (estado === 'error') throw new ErrorProveedor(400, d.error ?? d.error_message ?? 'error')
  }
  throw new ErrorProveedor(504, 'TaskTimeout')
}

/* eslint-disable @typescript-eslint/no-explicit-any */
// Su documentación muestra dos formas de resultado: lista `output[]` con `type`, o un objeto por aspecto.
function leerPuntuaciones(d: any) {
  const ui: Record<string, number> = {}
  const urls: string[] = []
  const zonas: Record<string, string> = {}
  let global: number | undefined, edad: number | undefined
  const porClave = Object.fromEntries(Object.entries(ANALISIS).map(([a, k]) => [k, a]))
  const visitar = (nodo: any, clave?: string) => {
    if (!nodo || typeof nodo !== 'object') return
    if (Array.isArray(nodo)) return nodo.forEach((x) => visitar(x, clave))
    const tipo = nodo.type ?? clave
    if (typeof nodo.ui_score === 'number' && tipo && porClave[tipo] && ui[porClave[tipo]] == null) ui[porClave[tipo]] = nodo.ui_score
    // La primera imagen dentro del resultado de un aspecto es su mapa de zonas
    if (tipo && porClave[tipo] && !zonas[porClave[tipo]]) {
      const u = Object.values(nodo).flat().find((v) => typeof v === 'string' && /^https?:\/\//.test(v))
      if (u) zonas[porClave[tipo]] = u as string
    }
    if (tipo === 'all' || tipo === 'all_score') global ??= nodo.score ?? nodo.ui_score
    if (tipo === 'skin_age') edad ??= nodo.score ?? nodo.ui_score ?? nodo.value
    for (const [k, v] of Object.entries(nodo)) {
      if (typeof v === 'string' && /^https?:\/\//.test(v)) urls.push(v)
      else if (Array.isArray(v) && v.every((x) => typeof x === 'string')) urls.push(...v.filter((x) => /^https?:\/\//.test(x)))
      else if (k === 'skin_age' && typeof v === 'number') edad ??= v
      else if (k === 'all' && v && typeof v === 'object' && typeof (v as any).score === 'number') global ??= (v as any).score
      else visitar(v, k)
    }
  }
  visitar(d.results ?? d)
  return { ui, urls: [...new Set(urls)], zonas, global, edad }
}

/**
 * Tipo de piel: Perfect Corp no publica cómo lo devuelve, así que se busca cualquier texto con la clase
 * bajo skin_type (whole / t_zone / u_zone). La forma real se escribe en los logs para comprobarla en la primera prueba.
 */
function leerTipoPiel(d: any): ResultadoFoto['tipo_piel'] {
  let nodo: any
  const buscar = (x: any, clave?: string) => {
    if (nodo || !x || typeof x !== 'object') return
    if (Array.isArray(x)) return x.forEach((y) => buscar(y, clave))
    if ((x.type ?? clave) === TIPO_PIEL) { nodo = x; return }
    for (const [k, v] of Object.entries(x)) buscar(v, k)
  }
  buscar(d.results ?? d)
  if (!nodo) return undefined
  console.log('[perfectcorp] tipo de piel', JSON.stringify(forma(nodo)))
  const clase = (x: any): TipoPiel | undefined => {
    if (typeof x === 'string' && !/^https?:/.test(x)) return CLASE.find(([re]) => re.test(x))?.[1]
    if (x && typeof x === 'object') for (const v of Object.values(x)) { const c = clase(v); if (c) return c }
    return undefined
  }
  const out = { cara: clase(nodo.whole ?? nodo), t: clase(nodo.t_zone), u: clase(nodo.u_zone) }
  return out.cara || out.t || out.u ? out : undefined
}

// Forma del resultado sin enlaces, para calibrar (aparece en los logs de Vercel)
function forma(x: any, prof = 0): any {
  if (prof > 4) return '…'
  if (Array.isArray(x)) return x.length ? [forma(x[0], prof + 1), `(${x.length})`] : []
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, forma(v, prof + 1)]))
  return typeof x === 'string' ? (x.startsWith('http') ? 'url' : x.slice(0, 30)) : x
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Intensidad mínima (100 − nota) para simular un aspecto, y fuerza máxima de la simulación */
const SIM_MIN = 25, SIM_MAX = 0.5

export async function analizarFoto(jpegBase64: string): Promise<ResultadoFoto | { error: string }> {
  const clave = process.env.PERFECTCORP_API_KEY
  if (!clave) return { error: 'El análisis con foto aún no está activado (falta la clave del proveedor). Sigue sin foto.' }
  if (jpegBase64.length > 4_000_000) return { error: 'La foto es demasiado grande.' }
  const api = cliente(clave)
  try {
    const fileId = await subir(api, Buffer.from(jpegBase64, 'base64'))

    // 1. Análisis: 12 aspectos más el tipo de piel en calidad SD (16 unidades), con las zonas pintadas sobre la cara
    const pedir = (acciones: string[]) => api('/s2s/v2.0/task/skin-analysis', {
      method: 'POST',
      body: { src_file_id: fileId, dst_actions: acciones, miniserver_args: { enable_mask_overlay: true }, format: 'json' },
    })
    // 13 aspectos (16 unidades). Si la versión de la API no acepta los dos nuevos, se repite sin ellos (un error así no gasta unidades)
    const t = await pedir([...Object.values(ANALISIS), TIPO_PIEL]).catch((e) => {
      if (e instanceof ErrorProveedor && /not available|invalid/i.test(e.codigo)) {
        console.error('[perfectcorp] sin tipo de piel ni bolsas:', e.codigo)
        return pedir(Object.values(ANALISIS).filter((k) => k !== 'eye_bag'))
      }
      throw e
    })
    const d = await esperarTarea(api, `/s2s/v2.0/task/skin-analysis/${t.data.task_id}`)
    console.log('[perfectcorp] analisis', JSON.stringify(forma(d)))
    const { ui, urls, zonas, global, edad } = leerPuntuaciones(d)
    if (!Object.keys(ui).length) return { error: 'El servicio de análisis ha respondido en un formato inesperado. Sigue sin foto.' }
    const puntuaciones: Puntuaciones = Object.fromEntries(Object.entries(ui).map(([a, s]) => [a, Math.max(0, Math.min(100, 100 - s))]))

    // 2. Simulación del "después": los 4 aspectos más marcados que se pueden simular (4 unidades)
    let despues: string | undefined
    // Solo lo que está marcado de verdad (nota de 75 o menos) y con una fuerza proporcional. Antes se simulaban siempre
    // 4 aspectos con un mínimo de 0,3: en una piel sana la cara salía planchada, con aspecto de filtro (prueba de Hugo, 30/11).
    // Sin nada marcado no hay simulación: el paso del antes y el después no sale y se ahorran 4 unidades.
    const top = Object.entries(puntuaciones).filter(([a, v]) => SIMULACION[a] && v >= SIM_MIN).sort((a, b) => b[1] - a[1]).slice(0, 4)
    if (top.length) {
      try {
        const cuerpo: Record<string, unknown> = { src_file_id: fileId }
        for (const [a, v] of top) cuerpo[SIMULACION[a]] = Math.round(Math.min(SIM_MAX, v / 100) * 100) / 100
        const ts = await api('/s2s/v2.0/task/skin-simulation', { method: 'POST', body: cuerpo })
        const ds = await esperarTarea(api, `/s2s/v2.0/task/skin-simulation/${ts.data.task_id}`)
        console.log('[perfectcorp] simulacion', JSON.stringify(forma(ds)))
        despues = leerPuntuaciones(ds).urls[0]
      } catch (e) {
        console.error('[perfectcorp] simulacion fallida', (e as Error).message) // el análisis sigue valiendo sin simulación
      }
    }

    return {
      puntuaciones,
      ui,
      edad_piel: edad,
      tipo_piel: leerTipoPiel(d),
      puntuacion_global: global,
      imagenes: { marcas: urls, zonas, despues, caducan: new Date(Date.now() + 2 * 3600_000).toISOString() },
    }
  } catch (e) {
    const codigo = e instanceof ErrorProveedor ? e.codigo : (e as Error).message
    console.error('[perfectcorp] error', codigo)
    return { error: mensaje(codigo) }
  }
}

/**
 * Calibración del antes y después (solo administración, Hugo 30/11): la misma foto y los mismos aspectos
 * a varias fuerzas, para elegir a ojo la que queda natural. Cada fuerza es una simulación: 4 unidades.
 */
export async function simularFuerzas(jpegBase64: string, aspectos: string[], fuerzas: number[]): Promise<{ fuerza: number; url?: string; error?: string }[] | { error: string }> {
  const clave = process.env.PERFECTCORP_API_KEY
  if (!clave) return { error: 'Falta la clave de Perfect Corp en este entorno.' }
  const claves = aspectos.map((a) => SIMULACION[a]).filter(Boolean)
  if (!claves.length || !fuerzas.length || fuerzas.length > 4) return { error: 'Elige al menos un aspecto y de 1 a 4 fuerzas.' }
  const api = cliente(clave)
  try {
    const fileId = await subir(api, Buffer.from(jpegBase64, 'base64'))
    return await Promise.all(fuerzas.map(async (fuerza) => {
      try {
        const cuerpo: Record<string, unknown> = { src_file_id: fileId }
        for (const k of claves) cuerpo[k] = fuerza
        const ts = await api('/s2s/v2.0/task/skin-simulation', { method: 'POST', body: cuerpo })
        const ds = await esperarTarea(api, `/s2s/v2.0/task/skin-simulation/${ts.data.task_id}`)
        return { fuerza, url: leerPuntuaciones(ds).urls[0] }
      } catch (e) {
        return { fuerza, error: mensaje(e instanceof ErrorProveedor ? e.codigo : (e as Error).message) }
      }
    }))
  } catch (e) {
    return { error: mensaje(e instanceof ErrorProveedor ? e.codigo : (e as Error).message) }
  }
}

export const ASPECTOS_SIMULABLES = Object.keys(SIMULACION)
