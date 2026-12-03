// Pago de la web para consumidora con Stripe Checkout, sin SDK: dos llamadas a la API REST.
// Necesita STRIPE_SECRET_KEY en Vercel. Sin ella, la web enseña el ejemplo y avisa de que el pago aún no está activo.

export const PRECIO_CENTIMOS = 500
export const PRECIO_TEXTO = '5 €'
/** Intentos de análisis por pago, por si la foto sale mal. Cada intento gasta unidades de Perfect Corp. */
export const INTENTOS_POR_PAGO = 3

export const pagoActivo = () => !!process.env.STRIPE_SECRET_KEY
/** Solo para probar en local sin pagar ni gastar unidades: ONLINE_PRUEBA=1 y la sesión «prueba» usan datos de ejemplo. */
export const esPrueba = (sesion: string) => process.env.ONLINE_PRUEBA === '1' && sesion === 'prueba'
export const sesionValida = (s: string) => /^cs_(test|live)_[A-Za-z0-9]{10,}$/.test(s)

async function stripe(ruta: string, cuerpo?: URLSearchParams) {
  const r = await fetch(`https://api.stripe.com/v1/${ruta}`, {
    method: cuerpo ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, ...(cuerpo ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: cuerpo,
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  const j = await r.json().catch(() => null)
  if (!r.ok) throw new Error(j?.error?.message ?? `Stripe ${r.status}`)
  return j
}

/** Crea la sesión de pago y devuelve la URL de Stripe a la que hay que ir. */
export async function crearPago(origen: string): Promise<string> {
  const p = new URLSearchParams({
    mode: 'payment',
    locale: 'es',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(PRECIO_CENTIMOS),
    'line_items[0][price_data][product_data][name]': 'Análisis de piel con IA y rutina personalizada',
    // Stripe Managed Payments (Stripe cobra y declara el IVA) exige un código de impuesto: IA en la nube para uso personal
    'line_items[0][price_data][product_data][tax_code]': 'txcd_10105001',
    'line_items[0][price_data][product_data][description]': 'Hugo’s Skin Read: informe de 11 aspectos de tu piel y rutina personalizada elegida entre más de 3.500 productos analizados.',
    success_url: `${origen}/piel/analisis?pago={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origen}/piel`,
  })
  const s = await stripe('checkout/sessions', p)
  return s.url as string
}

/** ¿Esta sesión de Stripe está pagada por el importe correcto? */
export async function pagoHecho(sesion: string): Promise<boolean> {
  if (!pagoActivo() || !sesionValida(sesion)) return false
  try {
    const s = await stripe(`checkout/sessions/${encodeURIComponent(sesion)}`)
    return s.payment_status === 'paid' && s.amount_total >= PRECIO_CENTIMOS && s.currency === 'eur'
  } catch {
    return false
  }
}
