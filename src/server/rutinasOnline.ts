// WEB PARA CONSUMIDORA: copia de rutinas.ts sobre su propio motor (src/server/motorOnline), separada de las farmacias.
// Compiten todos los productos de Hugo's Beauty Project (Hugo, 30/11), sin stock ni lista de farmacia.
// Solo se usa en el servidor: las reglas no llegan nunca al navegador.
/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
const motor = require('./motorOnline/motor.js')
const { TODOS } = require('./motorOnline/catalogo.js')
// Ficha de cada producto en hugosbeautyproject.com: enlace, foto y la nota de Hugo por problema (scripts/online/enlaces-web.cjs)
const WEB: Record<string, { slug: string; foto: string | null; notas: { problema: string; nota: number; por_que: string }[] }> = require('./motorOnline/web-hbp.json')
export const WEB_HBP = 'https://hugosbeautyproject.com'

/** Datos de la web de Hugo para enseñar con el producto (null si no tiene ficha publicada) */
export function webDe(id: string | null | undefined) {
  const w = id ? WEB[id] : undefined
  if (!w) return null
  const para = w.notas[0]?.problema
  return { url: `${WEB_HBP}/productos/${w.slug}`, comparar: `${WEB_HBP}/productos/comparar?p=${encodeURIComponent(w.slug)}${para ? `&para=${encodeURIComponent(para)}` : ''}`, foto: w.foto ? `${WEB_HBP}/img/tienda/${w.foto}` : null, notas: w.notas }
}

// Sin tope de precio en ningún nivel: los niveles solo cambian el número de productos.
export const NIVELES = [
  { clave: 'basica', nombre: 'Básica', productos: 3, presupuesto: 'alto' },
  { clave: 'media', nombre: 'Media', productos: 4, presupuesto: 'alto' },
  { clave: 'completa', nombre: 'Completa', productos: 5, presupuesto: 'alto' },
] as const

// Todo lo recomendable con precio en España: farmacia, perfumería, cosmética coreana…
const LISTA: any[] = TODOS.filter((p: any) => !p.retirado && !p.sin_verificar && !p.sin_precio_es && p.pvp_eur != null)
export const PRODUCTOS_ONLINE = LISTA.length

function resumen(out: any, bajoPedido: Set<string>) {
  return {
    total: out.total,
    modo: out.modo,
    productos: out.productos.map((p: any) => ({
      paso: p.paso, turno: p.turno, slot: p.slot, id: p.id ?? null, marca: p.marca ?? null, producto: p.producto ?? null,
      precio: p.precio ?? null, formato_ml: p.formato_ml ?? null, para: p.para, activo: p.activo ?? null, dosis: p.dosis ?? null,
      motivo: p.producto ? null : p.motivo ?? null, aparte: !!p.aparte,
      dosis_tipo: p.dosis_tipo ?? null, ademas: p.ademas ?? [], frecuencia: p.frecuencia ?? null,
      bajo_pedido: p.id ? bajoPedido.has(p.id) : false,
      // Empates del motor: productos que cumplen igual de bien, para enseñarlos como opciones (solo se pasan, no se recalculan)
      empate: (p.empate ?? []).map((e: any) => ({ id: e.id, marca: e.marca, producto: e.producto, precio: e.precio ?? null, bajo_pedido: e.id ? bajoPedido.has(e.id) : false })),
    })),
    rutina: out.rutina,
    semana: out.semana,
    escalado: out.escalado,
    avisos: out.avisos,
    queda_fuera: out.queda_fuera,
    ingredientes: (out.opciones ?? []).map((o: any) => ({ papel: o.papel, nombre: o.nombre, ficha: o.ficha ?? null, turno: o.turno, objetivos: o.objetivos, por_que: o.por_que, limite: o.limite, motivo: o.motivo })),
    prioridad: out.prioridad ?? null,
  }
}

export function calcularRutinasOnline(respuestas: Record<string, any>) {
  if (respuestas.edad === '-14')
    return { sin_rutina: 'Con menos de 14 años no damos rutina: lo indicado es consultarlo con el pediatra o el dermatólogo.' }
  const sinPedido = new Set<string>()
  const rutinas: Record<string, any> = {}
  let comun: any = null
  // El presupuesto lo elige la persona (web para consumidora); sin respuesta, sin tope. Los tres niveles encadenados
  const tope = ['bajo', 'medio', 'alto'].includes(respuestas.presupuesto) ? respuestas.presupuesto : 'alto'
  const outs = motor.calcularNiveles(respuestas, LISTA, NIVELES.map((n) => ({ productos: n.productos, presupuesto: tope })))
  for (const [i, n] of NIVELES.entries()) {
    const out = outs[i]
    const r = resumen(out, sinPedido)
    for (const p of r.productos) { (p as any).web = webDe(p.id); for (const e of p.empate) (e as any).web = webDe(e.id) }
    rutinas[n.clave] = { nombre: n.nombre, ...r }
    comun ??= { perfil: out.perfil, derivacion: out.derivacion, no_recomiendo: out.no_recomiendo }
  }
  const unica = respuestas.receta === 'si'
  return { ...comun, rutinas, unica, presupuesto: tope, productos_en_stock: LISTA.length, sin_stock: false }
}

