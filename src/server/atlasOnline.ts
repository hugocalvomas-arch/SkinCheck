// WEB PARA CONSUMIDORA: prepara los datos del informe «atlas» (src/lib/informeAtlas.ts) a partir del resultado del motor online,
// la lectura y las fichas de ingredientes de Hugo's Beauty Project. Solo en el servidor; el navegador solo da formato.
/* eslint-disable @typescript-eslint/no-explicit-any */
import FICHAS from '@/server/datos/fichas-ingredientes.json'
import type { ResultadoFoto } from '@/server/analisisPiel'
import type { Lectura } from '@/server/lectura'
import { textosConsulta } from '@/app/kiosko/[id]/consultas'
import { ASPECTOS, type AtlasDatos, type AtlasNivel, type AtlasProducto } from '@/lib/informeAtlas'
import { WEB_HBP } from '@/server/rutinasOnline'

const FICHA = FICHAS as Record<string, any>
const BASE_PASO = /^(limpiador|hidratante|contorno|protector)/i

const CAT = (paso: string) => (/limpia/i.test(paso) ? 'limpiador' : /sérum|serum|tratamiento|exfol/i.test(paso) ? 'serum' : /contorno/i.test(paso) ? 'contorno' : /solar|protector/i.test(paso) ? 'solar' : 'crema')
const MODO: Record<string, string> = {
  limpiador: 'Sobre la piel húmeda, masajea un minuto y aclara con agua tibia.',
  serum: 'Unas gotas sobre la piel limpia y seca. Espera un minuto antes del siguiente paso.',
  crema: 'Una cantidad del tamaño de una avellana en cara y cuello.',
  contorno: 'Una cantidad pequeña, a toquecitos, en el hueso alrededor del ojo.',
  solar: 'Dos dedos de producto para cara y cuello, el último paso de la mañana. Renueva si estás al sol.',
}

function niveles(rutinas: any, lectura: Lectura): Record<string, AtlasNivel> {
  const out: Record<string, AtlasNivel> = {}
  for (const [clave, n] of Object.entries<any>(rutinas?.rutinas ?? {})) {
    const productos: AtlasProducto[] = (n.productos ?? []).filter((p: any) => p.producto).map((p: any) => {
      const cat = CAT(p.paso ?? '')
      return {
        paso: p.paso, turno: p.turno === 'AMPM' ? 'AMPM' : p.turno ?? 'AM', cat, marca: p.marca, nombre: p.producto, precio: p.precio ?? null, ml: p.formato_ml ?? null,
        activo: p.activo ?? null, frec: p.frecuencia ?? null, para: String(p.para ?? '').replace(/\.$/, ''), modo: MODO[cat],
        dosis: p.dosis_tipo === 'declarada' && p.dosis ? String(p.dosis).split(',')[0] : null,
        ademas: (p.ademas ?? [])[0] ? String(p.ademas[0]).replace(/^lleva además /, '') : null,
        url: p.web?.url ?? null, comparar: p.web?.comparar ?? null, foto: p.web?.foto ?? null,
        nota: p.web?.notas?.[0] ?? null,
        empate: (p.empate ?? []).map((e: any) => ({ marca: e.marca, nombre: e.producto, precio: e.precio ?? null, url: e.web?.url ?? null })),
      }
    })
    // La semana: una fila por cada activo que no va todas las noches
    const sem: any[] = n.semana ?? []
    const nombres = [...new Set(sem.flatMap((d) => d.noche ?? []))].filter((x) => !BASE_PASO.test(x))
    const semana = nombres.map((x) => ({ momento: 'Por la noche', activo: x, dias: ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => !!sem.find((s) => s.dia === d)?.noche?.includes(x)) }))
    const principal = productos.find((p) => p.activo && p.cat === 'serum')
    const objetivo = lectura.objetivos.find((o) => o.plazo)
    const calendario = [
      { cuando: 'Hoy', que: 'Empieza con la base: limpiador, hidratante y, cada mañana, protector solar.' },
      principal ? { cuando: 'Semana 1', que: `Añade ${principal.nombre}${principal.frec ? `: ${principal.frec.toLowerCase()}` : ''}.` } : { cuando: 'Semana 1', que: 'Mantén la rutina cada día: la constancia es lo que más cuenta.' },
      { cuando: 'Semana 3', que: (n.queda_fuera ?? []).length || productos.filter((p) => p.activo).length > 1 ? 'Si tu piel lo tolera bien, incorpora el siguiente activo. Uno nuevo cada dos semanas como mínimo.' : 'Si no hay rojez ni escozor, puedes subir la frecuencia del activo como se indica.' },
      { cuando: 'Semana 8 a 12', que: objetivo?.plazo ? `Valora los resultados. ${objetivo.nombre}: ${objetivo.plazo.charAt(0).toLowerCase()}${objetivo.plazo.slice(1)}` : 'Valora los resultados y repite el análisis para comparar.', hito: true },
    ]
    const despues: [string, string][] = (n.queda_fuera ?? []).map((q: any) => [q.que, String(q.por ?? '').replace(/^No cabe sin pasar de 6 productos: /, '')] as [string, string]).slice(0, 4)
    out[clave] = { clave, nombre: n.nombre, total: n.total ?? productos.reduce((s, p) => s + (p.precio ?? 0), 0), productos, semana, calendario, despues }
  }
  return out
}

export function datosAtlas(a: ResultadoFoto, rutinas: any, lectura: Lectura, elegidas: string[] = []): AtlasDatos {
  const notas: Record<string, number> = {}
  for (const k of Object.keys(ASPECTOS)) {
    const v = a.ui?.[k] ?? (a.puntuaciones?.[k] != null ? 100 - a.puntuaciones[k] : null)
    if (v != null) notas[k] = Math.round(v)
  }
  const imagenes: Record<string, string> = {}
  for (const [k, u] of Object.entries<any>((a as any).imagenes?.zonas ?? {})) if (typeof u === 'string') imagenes[k] = u

  const objetivos = lectura.objetivos.filter((o) => notas[o.aspecto] != null).slice(0, 2).map((o, i) => ({
    aspecto: o.aspecto,
    frase: o.que_es || ASPECTOS[o.aspecto]?.mira || o.nombre,
    porque: elegidas.includes(o.aspecto)
      ? `Tu nota es ${notas[o.aspecto]} y lo has elegido como ${i === 0 ? 'lo primero' : 'lo segundo'} que quieres tratar: tu rutina lo trabaja ${i === 0 ? 'en primer lugar' : 'a continuación'}.`
      : `Con un ${notas[o.aspecto]}, es ${i === 0 ? 'tu nota más baja' : 'de tus notas más bajas'}, y es lo que tu rutina trabaja ${i === 0 ? 'en primer lugar' : 'a continuación'}.`,
    papel: o.alcance ?? 'La cosmética ayuda, con constancia.',
    con: o.ingredientes.length ? `Con ${o.ingredientes.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join(', ').replace(/, ([^,]*)$/, ' y $1')}, y siempre con protector solar.` : 'Con una rutina básica bien hecha y protector solar cada mañana.',
    plazo: o.plazo,
  }))

  const opciones: any[] = (rutinas?.rutinas?.completa?.ingredientes ?? []).filter((o: any) => o.papel !== 'alternativa')
  const ingredientes = lectura.ingredientes.map((g) => {
    const o = opciones.find((x) => x.nombre === g.nombre) ?? {}
    const f = o.ficha ? FICHA[o.ficha] : undefined
    const r = f?.resumen ?? {}
    return {
      nombre: g.nombre,
      papel: g.ahora ? (o.papel === 'prioridad' ? 'Activo principal' : 'En tu rutina') : 'Más adelante',
      cuando: r['Cuándo usar'] ?? (g.turno === 'AM' ? 'De día' : g.turno === 'PM' ? 'Por la noche' : ''),
      para: g.para,
      que: [r['Qué es'], f?.frase ?? g.frase].filter(Boolean).join('. ').replace(/\.\./g, '.'),
      hace: g.frase ?? '',
      porque: g.por_que,
      uso: g.motivo ? g.motivo : g.turno === 'PM' ? 'Por la noche, después de limpiar y antes de la hidratante.' : g.turno === 'AM' ? 'Por la mañana, antes de la hidratante y del protector solar.' : 'En el paso de tratamiento, después de limpiar.',
      cuidado: [o.limite, r['Principal precaución']].filter(Boolean).join(' ') || 'Si notas escozor que no se va, espacia el uso.',
      ciencia: (f?.usos ?? []).filter((u: any) => !/[¿?]/.test(u.t)).slice(0, 4),
      dosis: r['Dosis estudiada'] ?? null,
      url: o.ficha && f ? `${WEB_HBP}/ingredientes/${o.ficha}` : null,
      ahora: g.ahora,
      motivo: g.motivo,
    }
  })

  const completa = rutinas?.rutinas?.completa ?? {}
  return {
    fecha: '', fechaCorta: '',   // las pone el navegador al abrir el informe
    notas, imagenes, objetivos, ingredientes,
    niveles: niveles(rutinas, lectura),
    consejos: [
      ['Protector solar, todos los días', 'Aunque esté nublado o no salgas. Es lo que más protege de arrugas y manchas, y sin él los activos rinden menos.'],
      ['Un producto nuevo cada vez', 'Empieza por la base y añade los activos de uno en uno, con dos semanas entre cada uno. Si algo irrita, sabrás cuál ha sido.'],
      ['Menos es más', 'Un guisante de sérum y una avellana de crema bastan para toda la cara. Más cantidad no da mejores resultados.'],
      ['Dale tiempo', 'La piel tarda entre 8 y 12 semanas en dejar ver los cambios. Haz fotos con la misma luz para compararlas.'],
    ],
    avisos: (completa.avisos ?? []).slice(0, 4),
    consultas: textosConsulta(rutinas?.derivacion),
    web: WEB_HBP,
    elegidas: elegidas.length > 0,
  }
}
