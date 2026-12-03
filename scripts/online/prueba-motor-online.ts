/* eslint-disable */
// Prueba del motor de la web para consumidora (03/12): N casos al azar por el test real → motor → informe, comprobando reglas básicas.
// Uso: npx tsx scripts/online/prueba-motor-online.ts <semilla> <casos>. No llama a Perfect Corp: usa la foto de ejemplo con notas al azar.
import { PREGUNTAS_ONLINE, visiblesOnline, opcionesOnline, completar, limpiarOnline, OPCIONES_EDAD } from '@/lib/testOnline'
import { resultadoOnline, fotoEjemplo } from '@/server/analisisOnline'
import { htmlAtlas } from '@/lib/informeAtlas'
const ASP = ['acne','brillo','poros','manchas','tono','ojeras','arrugas','firmeza','textura','rojez','hidratacion']
let seed = Number(process.argv[2] || 1); const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
const RETI = /retin|retinal|tretino|adapal|bakuchiol/i
const N = Number(process.argv[3] || 300); const fallos: string[] = []; const stats: any = { ok: 0, prods: 0, sinWeb: 0, sinRutina: 0, deriv: 0 }
const base = fotoEjemplo()
for (let n = 0; n < N; n++) {
  const ui: any = Object.fromEntries(ASP.map(a => [a, Math.round(5 + rnd() * 90)]))
  const puntuaciones = Object.fromEntries(Object.entries(ui).map(([k, v]: any) => [k, 100 - v]))
  const foto: any = { ...base, ui, puntuaciones, tipo_piel: { cara: pick(['seca','mixta','grasa','normal']) } }
  const edad = pick(OPCIONES_EDAD.map(o => o[0]).filter(e => e !== '-14'))
  const r: any = { edad_tramo: edad, _notas: ui }
  for (let k = 0; k < 30; k++) {
    const vis = visiblesOnline(r).filter(q => r[q.id] === undefined)
    if (!vis.length) break
    const q = vis[0]; const ops = opcionesOnline(q, completar(r)).map(o => String(o[0]))
    if (!ops.length) { r[q.id] = q.multi ? ['nada'] : ''; continue }
    if (q.id === 'prioridad') r[q.id] = rnd() < .5 ? [pick(ops)] : [...new Set([pick(ops), pick(ops)])]
    else if (q.multi) { const c = ops.filter(o => o !== 'nada'); r[q.id] = rnd() < .3 || !c.length ? [ops.includes('nada') ? 'nada' : ops[0]] : [...new Set([pick(c), pick(c)])] }
    else r[q.id] = pick(ops)
  }
  const tag = `caso ${n} (${edad}, prio ${r.prioridad}, pres ${r.presupuesto}, emb ${r.embarazo}, lact ${r.lactancia}, receta ${r.receta})`
  const limpio = limpiarOnline(r, ui)
  if (!limpio) { fallos.push(tag + ': respuestas rechazadas por limpiarOnline'); continue }
  let res: any
  try { res = resultadoOnline(limpio as any, foto) } catch (e: any) { fallos.push(tag + ': EXCEPCIÓN ' + e.message); continue }
  const R = res.rutinas
  if (R.sin_rutina) { stats.sinRutina++; continue }
  const deriv = Array.isArray(R.derivacion) ? R.derivacion.length > 0 : !!R.derivacion; if (deriv) { stats.deriv++; for (const d of R.derivacion) { const k = String(d.motivo ?? d.texto ?? d.id ?? JSON.stringify(d)).slice(0,60); (stats.dm ||= {})[k] = (stats.dm[k] || 0) + 1 } }
  for (const [clave, ru] of Object.entries<any>(R.rutinas)) {
    const ps = ru.productos.filter((p: any) => p.id)
    const ids = ps.map((p: any) => p.id)
    if (new Set(ids.map((i: string) => i)).size !== ids.length && ps.filter((p: any) => !p.aparte).length > 0) {
      const dup = ids.filter((x: string, i: number) => ids.indexOf(x) !== i); if (dup.length) fallos.push(`${tag} [${clave}]: producto repetido ${dup}`) }
    if (ps.filter((p: any) => !p.aparte).length > 6) fallos.push(`${tag} [${clave}]: ${ps.length} productos (>6)`)
    if (!ps.some((p: any) => /protec|spf|solar/i.test(p.paso + ' ' + p.slot + ' ' + p.producto))) fallos.push(`${tag} [${clave}]: sin protector solar`)
    if ((limpio.embarazo === 'si' || limpio.lactancia === 'si') && ps.some((p: any) => RETI.test((p.activo ?? '') + ' ' + p.producto))) fallos.push(`${tag} [${clave}]: retinoide en embarazo/lactancia: ${ps.filter((p:any)=>RETI.test((p.activo??'')+' '+p.producto)).map((p:any)=>p.producto)}`)
    const tope: any = { bajo: 30, medio: 60 }[limpio.presupuesto as string]
    const sinS = ps.filter((p: any) => p.slot !== 'S' && !p.aparte).reduce((a: number, p: any) => a + (p.precio ?? 0), 0)
    if (tope && sinS > tope + 0.01) { stats.sobre = (stats.sobre || 0) + 1; if ((stats.sobreEj || []).length < 3) (stats.sobreEj ||= []).push(`${clave} ${limpio.presupuesto} ${sinS.toFixed(2)}€ ${ps.map((p:any)=>p.slot).join(',')}`) }
    for (const p of ps) { stats.prods++; if (!p.web) stats.sinWeb++; if (p.precio == null) fallos.push(`${tag}: sin precio ${p.id}`) }
  }
  try { const html = ['basica','media','completa'].map(k => htmlAtlas(res.atlas, k, null)).join(''); if (!html || html.length < 5000 || /undefined|NaN|\[object Object\]/.test(html.replace(/<script[\s\S]*?<\/script>/g,''))) fallos.push(tag + ': informe con undefined/NaN o vacío') } catch (e: any) { fallos.push(tag + ': informe EXCEPCIÓN ' + e.message) }
  stats.ok++
}
console.log(JSON.stringify(stats)); console.log(fallos.length + ' fallos'); const g: any = {}; for (const f of fallos) { const k = f.replace(/^caso \d+ \([^)]*\)/, '').replace(/: .*?(rutina|productos|retinoide|sin protector|repetido|informe|EXCEP|rechaz)/, ': $1').slice(0, 90); g[k] = (g[k] || 0) + 1 }
console.log(g); console.log(fallos.slice(0, 15).join('\n'))
