// Informe «atlas» de la web para consumidora (diseño aprobado por Hugo el 25/11, adaptado a la consumidora el 30/11).
// Genera un documento HTML en páginas A4 que se ve en el móvil y se guarda en PDF con «Imprimir → Guardar como PDF».
// Es solo formato: los datos los prepara el servidor (src/server/atlasOnline.ts). Se ejecuta en el navegador.
 

export type AtlasProducto = {
  paso: string; turno: string; cat: string; marca: string; nombre: string; precio: number | null; ml: number | null
  activo: string | null; frec: string | null; para: string; modo: string; dosis: string | null; ademas: string | null
  url: string | null; comparar: string | null; foto: string | null; nota: { problema: string; nota: number; por_que: string } | null
  empate: { marca: string; nombre: string; precio: number | null; url: string | null }[]
}
export type AtlasNivel = {
  clave: string; nombre: string; total: number; productos: AtlasProducto[]
  semana: { momento: string; activo: string; dias: boolean[] }[]
  calendario: { cuando: string; que: string; hito?: boolean }[]
  despues: [string, string][]
}
export type AtlasDatos = {
  fecha: string; fechaCorta: string
  notas: Record<string, number>; imagenes: Record<string, string>
  objetivos: { aspecto: string; frase: string; porque: string; papel: string; con: string; plazo: string | null }[]
  ingredientes: { nombre: string; papel: string; cuando: string; para: string[]; que: string; hace: string; porque: string; uso: string; cuidado: string; ciencia: { t: string; nivel: string }[]; dosis: string | null; url: string | null; ahora: boolean; motivo: string | null }[]
  niveles: Record<string, AtlasNivel>
  consejos: [string, string][]
  avisos: string[]
  consultas: string[]
  web: string
  /** La persona eligió qué tratar primero (si no, son sus notas más bajas) */
  elegidas?: boolean
}

export const ASPECTOS: Record<string, { n: string; mira: string; Bien: string; Leve: string; Moderado: string; Marcado: string }> = {
  arrugas: { n: 'Arrugas', mira: 'Las líneas finas y las arrugas visibles, sobre todo en la frente, el entrecejo y alrededor de los ojos.',
    Bien: 'Las líneas apenas se aprecian en la imagen. Es uno de tus puntos fuertes.',
    Leve: 'Se aprecian algunas líneas finas en las zonas de más expresión. Cambia despacio, y el protector solar diario es lo que más ayuda.',
    Moderado: 'Las líneas se aprecian con claridad en varias zonas. Una rutina constante, con protector solar cada mañana, es la base.',
    Marcado: 'Las líneas son de lo que más se aprecia en la imagen. Merece la pena cuidarlas con constancia y protección solar diaria.' },
  manchas: { n: 'Manchas', mira: 'Las zonas de color más oscuro que el resto de la piel y la uniformidad general del tono.',
    Bien: 'El tono se ve uniforme, con muy pocas zonas más oscuras.',
    Leve: 'Se aprecian algunas zonas de tono más oscuro, poco marcadas. El protector solar de cada día ayuda a que no se acentúen.',
    Moderado: 'Se aprecian manchas y tono desigual en varias zonas. El protector solar diario es la base para cuidarlas.',
    Marcado: 'Las manchas son de lo que más se aprecia. Si alguna es nueva, cambia o tiene varios tonos, enséñasela a un dermatólogo.' },
  textura: { n: 'Textura', mira: 'Lo lisa y regular que se ve la superficie de la piel.',
    Bien: 'La superficie se ve lisa y regular.',
    Leve: 'La superficie se ve algo menos uniforme en algunas zonas. Responde bien a una rutina constante.',
    Moderado: 'La superficie se ve irregular en varias zonas. La hidratación y la constancia son la base.',
    Marcado: 'La irregularidad de la superficie es de lo que más se aprecia. La trabajaremos poco a poco, sin agredir la piel.' },
  rojez: { n: 'Rojeces', mira: 'Las zonas de tono más rojizo, sobre todo en las mejillas y alrededor de la nariz.',
    Bien: 'Se aprecia muy poca rojez: tu piel se ve tranquila.',
    Leve: 'Se aprecia algo de rojez en algunas zonas, de forma leve. Por eso hemos dado preferencia a fórmulas suaves.',
    Moderado: 'Se aprecian zonas rojizas con claridad. Conviene elegir fórmulas suaves y consultarlo si notas molestias.',
    Marcado: 'La rojez es de lo que más se aprecia. Si pica, escuece o va a más, merece la pena que la vea un dermatólogo.' },
  brillo: { n: 'Brillo', mira: 'El brillo de la superficie, sobre todo en la frente, la nariz y la barbilla.',
    Bien: 'El brillo se ve equilibrado.',
    Leve: 'Se aprecia algo de brillo en la zona central del rostro. Las texturas ligeras ayudan a mantenerlo a raya.',
    Moderado: 'El brillo se aprecia con claridad en varias zonas. Conviene elegir texturas ligeras que no recarguen la piel.',
    Marcado: 'El brillo es de lo que más se aprecia. Lo trabajaremos con texturas ligeras y una limpieza suave.' },
  firmeza: { n: 'Firmeza', mira: 'Cómo se ve la tensión de la piel en el óvalo del rostro y en las mejillas.',
    Bien: 'El óvalo se ve definido y la piel, firme.',
    Leve: 'El óvalo ha perdido algo de definición. Se cuida con constancia y los cambios son graduales.',
    Moderado: 'Se aprecia pérdida de firmeza en el óvalo y las mejillas. La constancia es lo que más cuenta.',
    Marcado: 'La pérdida de firmeza es de lo que más se aprecia. La cosmética ayuda poco aquí: mejor tener expectativas realistas.' },
  hidratacion: { n: 'Hidratación', mira: 'Cómo de hidratada, flexible y confortable se ve la piel.',
    Bien: 'La piel se ve bien hidratada y flexible.',
    Leve: 'Se aprecian algunas zonas con menos hidratación.',
    Moderado: 'La piel se ve con falta de hidratación en varias zonas. Una buena hidratante es la base de todo lo demás.',
    Marcado: 'La falta de hidratación es de lo que más se aprecia. Antes que nada, cuidaremos la barrera de la piel.' },
  poros: { n: 'Poros', mira: 'Lo visibles que se ven los poros, sobre todo en la nariz y las mejillas.',
    Bien: 'Los poros apenas se aprecian.',
    Leve: 'Los poros se aprecian de forma leve en algunas zonas. Su tamaño cambia poco, pero su aspecto se puede cuidar.',
    Moderado: 'Los poros se aprecian con claridad en la zona central. Una limpieza constante ayuda a que se vean menos.',
    Marcado: 'Los poros son de lo que más se aprecia. Una limpieza constante y texturas ligeras son la base.' },
  ojeras: { n: 'Ojeras', mira: 'El tono y la sombra de la zona bajo los ojos.',
    Bien: 'La zona de los ojos se ve luminosa y descansada.',
    Leve: 'Se aprecia algo de sombra bajo los ojos. Un contorno específico ayuda a cuidar esta zona tan fina.',
    Moderado: 'Las ojeras se aprecian con claridad. Un contorno específico ayuda a cuidar la zona.',
    Marcado: 'Las ojeras son de lo que más se aprecia. Parte depende de la genética y del descanso, no solo de la crema.' },
  acne: { n: 'Imperfecciones', mira: 'Los granitos y las pequeñas imperfecciones visibles.',
    Bien: 'Apenas se aprecian imperfecciones: tu piel se ve limpia.',
    Leve: 'Se aprecian algunas imperfecciones aisladas. Una limpieza suave y constante es la base.',
    Moderado: 'Se aprecian imperfecciones en varias zonas. Una limpieza suave y productos que no obstruyan el poro son la base.',
    Marcado: 'Las imperfecciones son de lo que más se aprecia. Si duelen, dejan marca o no mejoran en 3 meses, consúltalo con un dermatólogo.' },
  tono: { n: 'Luminosidad', mira: 'Si el tono de la piel se ve luminoso y uniforme o algo apagado.',
    Bien: 'El tono se ve luminoso y uniforme.',
    Leve: 'El tono se ve algo apagado en algunas zonas.',
    Moderado: 'El tono se ve apagado en buena parte del rostro.',
    Marcado: 'La falta de luminosidad es de lo que más se aprecia en la imagen.' },
}

const PROBLEMA_WEB: Record<string, string> = {
  'piel-seca-barrera': 'piel seca', 'piel-sensible': 'piel sensible', 'grasa-brillos': 'brillos', 'puntos-negros': 'puntos negros', granos: 'granos',
  'poros-visibles': 'poros', 'tono-apagado': 'tono apagado', 'textura-irregular': 'textura', 'manchas-del-sol': 'manchas de sol',
  'marcas-post-grano-manchas': 'marcas de granos', 'arrugas-lineas-finas': 'arrugas', ojeras: 'ojeras', bolsas: 'bolsas',
}

const BANDA = (v: number) => (v >= 75 ? 'Bien' : v >= 50 ? 'Leve' : v >= 30 ? 'Moderado' : 'Marcado') as 'Bien' | 'Leve' | 'Moderado' | 'Marcado'
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)
let ORIGEN = ''
const url = (u: string | null | undefined) => (u && /^(https:\/\/|data:image\/)/.test(u) ? esc(u) : u && u.startsWith('/') ? esc(ORIGEN + u) : '')
const eur = (n: number | null) => (n == null ? '' : n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €')
const lista = (l: string[]) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || '')
const may = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const ROM = ['I', 'II', 'III']

const CSS = `
@page { size: A4; margin: 0; }
:root { --acento: #0F3E4C; --acento-tinta: #FFFFFF; --verde: #35BFAE;
  --a-04: color-mix(in srgb, var(--acento) 4%, white); --a-08: color-mix(in srgb, var(--acento) 8%, white); --a-16: color-mix(in srgb, var(--acento) 16%, white);
  --a-osc: color-mix(in srgb, var(--acento) 80%, black);
  --tinta: #15191C; --tinta-2: #4A535B; --tinta-3: #848D95; --linea: #DADFE2; --linea-2: #ECEFF1; --panel: #F4F6F7; --papel: #FFFFFF;
  --serif: 'Fraunces', Georgia, serif; --sans: 'Inter', 'Helvetica Neue', Arial, sans-serif; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: var(--sans); color: var(--tinta); background: #8a8f93; font-size: 9pt; line-height: 1.5; }
a { color: inherit; }
.pg { width: 210mm; height: 297mm; background: var(--papel); position: relative; overflow: hidden; margin: 0 auto 8mm; padding: 15mm 17mm 14mm; display: flex; flex-direction: column; break-after: page; }
@media print { body { background: none; } .pg { margin: 0; } .barra { display: none !important; } #doc { zoom: 1 !important; padding-top: 0 !important; } }
.serif { font-family: var(--serif); }
.cab { display: flex; justify-content: space-between; align-items: center; height: 9mm; border-bottom: .25mm solid var(--linea); margin-bottom: 8mm; flex: none; }
.cab .sec { font-size: 7pt; letter-spacing: .14em; text-transform: uppercase; color: var(--tinta-3); }
.pie { margin-top: auto; flex: none; display: flex; justify-content: space-between; align-items: flex-end; font-size: 7pt; color: var(--tinta-3); padding-top: 4mm; }
.pie .num { font-family: var(--serif); font-size: 9pt; color: var(--tinta-2); }
.cuerpo { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.kicker { font-size: 7pt; letter-spacing: .16em; text-transform: uppercase; color: var(--acento); font-weight: 600; }
h1, h2, h3 { font-family: var(--serif); font-weight: 350; letter-spacing: -.01em; }
h2 { font-size: 24pt; line-height: 1.08; } h3 { font-size: 14pt; line-height: 1.15; }
.lead { font-size: 10.5pt; line-height: 1.55; color: var(--tinta-2); max-width: 140mm; }
.peq { font-size: 7.5pt; color: var(--tinta-3); }
.et { font-size: 6.8pt; letter-spacing: .12em; text-transform: uppercase; color: var(--tinta-3); font-weight: 600; margin-bottom: 1mm; }
p + p { margin-top: 2mm; }
.apertura { display: grid; grid-template-columns: 22mm 1fr; gap: 0 6mm; margin-bottom: 7mm; }
.apertura .rom { font-family: var(--serif); font-weight: 300; font-size: 44pt; line-height: .9; color: var(--acento); }
.apertura h2 { margin: 1mm 0 3mm; }
.regla { position: relative; height: 4.2mm; }
.regla .pista { position: absolute; left: 0; right: 0; top: 2mm; height: .35mm; background: var(--linea); }
.regla .marca { position: absolute; top: 1.2mm; width: .25mm; height: 2mm; background: #B9C0C5; }
.regla .punto { position: absolute; top: .85mm; width: 2.7mm; height: 2.7mm; border-radius: 50%; background: var(--acento); transform: translateX(-50%); box-shadow: 0 0 0 .7mm var(--papel); }
.escala-ley { display: flex; font-size: 6.3pt; color: var(--tinta-3); position: relative; height: 3mm; }
.escala-ley span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
.nota-g { font-family: var(--serif); font-weight: 300; line-height: .9; }
.nivel { font-size: 7pt; letter-spacing: .1em; text-transform: uppercase; font-weight: 600; color: var(--tinta-2); }
.chip { display: inline-block; font-size: 6.5pt; letter-spacing: .1em; text-transform: uppercase; font-weight: 600; padding: .6mm 2mm; border-radius: 3mm; background: var(--a-08); color: var(--a-osc); border: .2mm solid var(--a-16); }
.chip.solido { background: var(--acento); color: var(--acento-tinta); border-color: var(--acento); }
.lamina { position: relative; background: var(--panel); border-radius: 1.2mm; overflow: hidden; }
.lamina img { width: 100%; height: 100%; object-fit: cover; display: block; }
.lamina .pie-l { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.6mm 2.4mm; font-size: 6.2pt; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.45)); }
.sep { height: .25mm; background: var(--linea); margin: 5mm 0; flex: none; }
.grupo { display: flex; justify-content: space-between; align-items: baseline; border-bottom: .25mm solid var(--tinta); padding-bottom: 1.5mm; margin-bottom: 4mm; }
.grupo b { font-family: var(--serif); font-weight: 400; font-size: 12pt; }
.grupo span { font-size: 7pt; color: var(--tinta-3); letter-spacing: .1em; text-transform: uppercase; }
.enlace { color: var(--acento); font-weight: 600; text-decoration: underline; text-underline-offset: .6mm; }
.barra { position: fixed; top: 0; left: 0; right: 0; z-index: 9; display: flex; gap: 8px; align-items: center; justify-content: space-between; padding: 10px 16px; background: #0F3E4C; color: #fff; font: 500 14px/1.2 var(--sans); }
.barra button { font: 600 14px var(--sans); background: #35BFAE; color: #0A2731; border: 0; border-radius: 10px; padding: 10px 14px; cursor: pointer; }
`

const LOGO = (alto = 9) => `<div style="display:flex;align-items:center;gap:2.4mm"><svg viewBox="0 0 40 40" style="height:${alto}mm;width:auto"><rect x="1" y="1" width="38" height="38" rx="10" fill="#0F3E4C"/><path d="M12 13v-3h3M25 10h3v3M28 27v3h-3M15 30h-3v-3" stroke="#35BFAE" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M22 12c-4 0-6 3-6 6l-2 3 2 1v3c0 1.5 1 2 2.5 2H21v2" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21h20" stroke="#35BFAE" stroke-width="1.2"/></svg><div style="line-height:1.05"><div style="font-family:var(--serif);font-size:${alto * 1.2}pt;color:#0F3E4C">Hugo’s Skin Read</div><div style="font-size:${Math.max(5.5, alto * .6)}pt;letter-spacing:.16em;text-transform:uppercase;color:#848D95">por Hugo’s Beauty Project</div></div></div>`

const ICON: Record<string, string> = {
  limpiador: '<path d="M18 14h12l2 6v20a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V20z"/><path d="M21 14V9h6v5M27 9h4"/>',
  serum: '<path d="M20 20h8v19a4 4 0 0 1-8 0z"/><path d="M22 20v-6h4v6M21 10h6v4h-6z"/>',
  crema: '<rect x="13" y="24" width="22" height="13" rx="3"/><path d="M14 24v-4h20v4"/>',
  contorno: '<path d="M20 15h8v24a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3z"/><path d="M22 15l2-5 2 5"/>',
  solar: '<path d="M18 18h12v20a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z"/><path d="M21 18v-5h6v5"/><circle cx="24" cy="28" r="3.2"/>',
}
const icono = (c: string) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${ICON[c] || ICON.crema}</svg>`
const SOL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" style="color:var(--acento)"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
const LUNA = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" style="color:var(--acento)"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'

function regla(v: number) {
  const marcas = [30, 50, 75].map((x) => `<i class="marca" style="left:${x}%"></i>`).join('')
  return `<div class="regla"><div class="pista"></div>${marcas}<div class="punto" style="left:${v}%"></div></div>`
}
const LEYENDA = '<div class="escala-ley"><span style="left:15%">Marcado</span><span style="left:40%">Moderado</span><span style="left:62.5%">Leve</span><span style="left:87.5%">Bien</span></div>'

/** Documento HTML completo del informe, para abrir en una pestaña nueva. `foto`: la foto de la persona (data URL del navegador). */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export function htmlAtlas(d0: AtlasDatos, nivelClave: string, foto: string | null, origen = ''): string {
  ORIGEN = origen
  const hoy = new Date()
  const d: AtlasDatos = { ...d0, fecha: d0.fecha || `${hoy.getDate()} de ${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}`, fechaCorta: d0.fechaCorta || `${String(hoy.getDate()).padStart(2, '0')}.${String(hoy.getMonth() + 1).padStart(2, '0')}.${hoy.getFullYear()}` }
  const N = d.niveles[nivelClave] ?? Object.values(d.niveles)[0]
  const A = ASPECTOS
  const prio = d.objetivos.map((o) => o.aspecto)
  const orden = Object.entries(d.notas).filter(([a]) => A[a]).sort((a, b) => a[1] - b[1])
  const resto = orden.filter(([a]) => !prio.includes(a))
  const leves = resto.filter(([, v]) => v < 75), bien = resto.filter(([, v]) => v >= 75)
  const fuertes = orden.filter(([, v]) => v >= 75).sort((a, b) => b[1] - a[1])
  const am = N.productos.filter((p) => p.turno.includes('AM')), pm = N.productos.filter((p) => p.turno.includes('PM'))
  const activos = d.ingredientes.filter((g) => g.ahora)
  const P: string[] = []
  const cab = (sec: string) => `<header class="cab">${LOGO(6)}<span class="sec">${esc(sec)}</span></header>`
  const pagina = (sec: string, cuerpo: string) => `<section class="pg">${cab(sec)}<div class="cuerpo">${cuerpo}</div><footer class="pie"><span>Estudio de tu piel · ${esc(d.fechaCorta)}</span><span class="num">{{N}}</span></footer></section>`

  /* 1 · Portada */
  {
    const huella = `<div style="position:relative;height:16mm;margin-top:2mm">
      <div style="position:absolute;left:0;right:0;top:7mm;height:.3mm;background:var(--tinta)"></div>
      ${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((x) => `<i style="position:absolute;left:${x}%;top:${x % 50 ? 5.6 : 4.4}mm;width:.25mm;height:${x % 50 ? 1.4 : 2.6}mm;background:var(--tinta)"></i>${x % 50 ? '' : `<span style="position:absolute;left:${x}%;top:10.5mm;transform:translateX(-50%);font-size:6.3pt;color:var(--tinta-3)">${x}</span>`}`).join('')}
      ${orden.map(([a, v]) => { const p = prio.includes(a); return `<i style="position:absolute;left:${v}%;top:${p ? 1.2 : 2.6}mm;width:${p ? 3 : 2}mm;height:${p ? 3 : 2}mm;border-radius:50%;transform:translateX(-50%);background:${p ? 'var(--acento)' : 'var(--tinta-3)'};opacity:${p ? 1 : 0.55}"></i>` }).join('')}
    </div>`
    P.push(`<section class="pg">
      <div style="display:flex;justify-content:space-between;align-items:center;height:14mm">${LOGO(11)}<span class="peq">${esc(d.fecha)}</span></div>
      <div style="display:grid;grid-template-columns:1fr 78mm;gap:10mm;margin-top:24mm;align-items:end">
        <div>
          <div class="kicker">Estudio facial personalizado</div>
          <h1 style="font-size:42pt;line-height:1.02;margin:5mm 0 7mm;font-weight:300">Así es<br><em style="font-style:italic;color:var(--acento)">tu piel hoy</em></h1>
          <p class="lead">Hemos estudiado once aspectos de tu piel a partir de tu foto y de tus respuestas. Aquí tienes lo que hemos visto, lo que te conviene cuidar primero y una rutina elegida para ti entre más de 3.500 productos analizados uno a uno.</p>
        </div>
        <figure><div class="lamina" style="height:97.5mm;border-radius:1.5mm">${foto ? `<img src="${url(foto)}" alt="">` : ''}</div>
          <figcaption class="peq" style="margin-top:2mm;letter-spacing:.12em;text-transform:uppercase;font-size:6.3pt">Foto del análisis · ${esc(d.fechaCorta)}</figcaption></figure>
      </div>
      <div style="margin-top:16mm">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="et">Tus 11 notas, sobre una misma escala</span><span class="peq"><span style="color:var(--acento)">●</span> Tus prioridades</span></div>
        ${huella}
      </div>
      <div style="margin-top:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;border-top:.25mm solid var(--tinta);padding-top:4mm">
        ${['Lo que hemos visto', 'Lo que te conviene cuidar', 'Cómo lo vas a trabajar'].map((t, i) => `<div><span class="serif" style="color:var(--acento);font-size:11pt">${ROM[i]}</span><div style="font-size:8.6pt;margin-top:.5mm">${t}</div></div>`).join('')}
      </div>
      <div style="margin-top:6mm;font-size:7pt;color:var(--tinta-3)">skinanalysis.hugosbeautyproject.com · Estudio cosmético: no sustituye la consulta médica.</div>
    </section>`)
  }

  /* 2 · Resumen */
  {
    const resumen = [
      ['Lo que hemos visto', fuertes.length ? `Tus puntos fuertes son ${lista(fuertes.slice(0, 3).map(([a]) => A[a].n.toLowerCase()))}.` : 'Ningún aspecto destaca de forma marcada: hay margen en varios.'],
      ['Lo que te conviene cuidar', prio.length ? `${may(lista(prio.map((a) => A[a].n.toLowerCase())))}: ${prio.length > 1 ? 'son tus prioridades' : 'es tu prioridad'}.` : 'Mantener tu piel como está: no hay nada que destaque.'],
      ['Cómo lo vas a trabajar', `Rutina ${N.nombre.toLowerCase()} de ${N.productos.length} productos${activos.length ? `, con ${lista(activos.map((g) => g.nombre.charAt(0).toLowerCase() + g.nombre.slice(1)))}` : ''}.`],
    ]
    const filas = orden.map(([a, v]) => `
      <div style="display:grid;grid-template-columns:30mm 1fr 10mm 17mm;gap:5mm;align-items:center;padding:2.3mm 0;border-bottom:.2mm solid var(--linea-2)">
        <span style="font-size:9pt;${prio.includes(a) ? 'font-weight:600' : ''}">${esc(A[a].n)}${prio.includes(a) ? ' <span style="color:var(--acento);font-size:7pt">●</span>' : ''}</span>
        ${regla(v)}<span class="serif" style="font-size:13pt;text-align:right">${v}</span><span class="nivel">${BANDA(v)}</span>
      </div>`).join('')
    P.push(pagina('Tu estudio en una página', `
      <div class="kicker">Resumen</div><h2 style="margin:2mm 0 7mm">Tu piel, de un vistazo</h2>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin-bottom:10mm">
        ${resumen.map(([t, x], i) => `<div style="border-top:.6mm solid ${i === 1 ? 'var(--acento)' : 'var(--tinta)'};padding-top:3mm"><div class="serif" style="color:var(--acento);font-size:10pt">${ROM[i]}</div><div class="et" style="margin-top:1mm">${t}</div><p style="font-size:9.5pt;line-height:1.45">${esc(x)}</p></div>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2mm"><span class="et">Tus 11 aspectos, de la nota más baja a la más alta</span><span class="peq"><span style="color:var(--acento)">●</span> Prioridades</span></div>
      <div style="display:grid;grid-template-columns:30mm 1fr 10mm 17mm;gap:5mm;padding-bottom:1mm"><span></span><div>${LEYENDA}</div></div>
      ${filas}
      <p class="peq" style="margin-top:5mm;max-width:150mm">Cada nota va de 0 a 100: cuanto más alta, mejor se ve ese aspecto en la imagen. Más que la cifra, importa el conjunto: con él hemos decidido qué cuidar primero.</p>`))
  }

  /* 3 · I: lo observado */
  {
    const tarjeta = ([a, v]: [string, number]) => `<div style="padding:1.8mm 0;border-top:.25mm solid var(--linea)">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b class="serif" style="font-weight:400;font-size:11.5pt">${esc(A[a].n)}</b><span><span class="serif" style="font-size:13pt">${v}</span> <span class="nivel" style="font-size:6.3pt;margin-left:1.5mm">${BANDA(v)}</span></span></div>
      <div style="margin:1mm 0 1.2mm">${regla(v)}</div><p style="font-size:7.8pt;line-height:1.4;color:var(--tinta-2)">${esc(A[a][BANDA(v)])}</p></div>`
    const prioCaja = (o: AtlasDatos['objetivos'][number]) => {
      const a = o.aspecto, v = d.notas[a], img = d.imagenes[a]
      return `<div style="background:var(--a-04);border-top:.6mm solid var(--acento);padding:4mm 4.5mm;display:grid;grid-template-columns:${img ? '34mm 1fr' : '1fr'};gap:4mm">
        ${img ? `<div class="lamina" style="height:46mm"><img src="${url(img)}" alt=""><div class="pie-l">${esc(A[a].n)}</div></div>` : ''}
        <div><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${esc(A[a].n)}</h3><span class="chip solido">Prioridad</span></div>
        <div style="display:flex;align-items:baseline;gap:2mm;margin:1.5mm 0"><span class="nota-g" style="font-size:28pt">${v}</span><span class="peq">/ 100</span><span class="nivel" style="margin-left:auto">${BANDA(v)}</span></div>
        ${regla(v)}
        <p style="font-size:8.4pt;margin-top:2.5mm"><span class="et" style="display:block">Qué miramos</span>${esc(A[a].mira)}</p>
        <p style="font-size:8.4pt;margin-top:2mm"><span class="et" style="display:block">Tu resultado</span>${esc(A[a][BANDA(v)])}</p></div></div>`
    }
    P.push(pagina('Lo que hemos visto', `<div class="apertura"><span class="rom">I</span><div><div class="kicker">Lo que hemos visto</div><h2>Once aspectos, uno a uno</h2><p class="lead">Empezamos por lo que marca tu rutina y seguimos con el resto, de la nota más baja a la más alta.</p></div></div>
      <div style="display:grid;grid-template-columns:${prio.length > 1 ? '1fr 1fr' : '1fr'};gap:6mm;margin-bottom:5mm">${d.objetivos.slice(0, 2).map(prioCaja).join('')}</div>
      <div class="grupo" style="margin-bottom:0"><b>El resto, de la nota más baja a la más alta</b><span>${leves.length} leves o más · ${bien.length} bien</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 7mm">${resto.map(tarjeta).join('')}
      </div>`))
    // Láminas del análisis: las zonas medidas en tu foto
    const conImg = orden.filter(([a]) => d.imagenes[a])
    if (conImg.length >= 3) {
      P.push(pagina('Lo que hemos visto', `<div class="kicker">Tu foto, zona por zona</div><h2 style="margin:2mm 0 3mm">Dónde lo hemos visto</h2>
        <p class="lead" style="margin-bottom:6mm">Cada lámina marca sobre tu foto lo que hemos medido en ese aspecto.</p>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4mm">${conImg.slice(0, 9).map(([a, v]) => `<figure><div class="lamina" style="height:62mm"><img src="${url(d.imagenes[a])}" alt=""><div class="pie-l">${esc(A[a].n)}</div></div><figcaption style="display:flex;justify-content:space-between;margin-top:1.5mm;font-size:8pt"><span>${esc(A[a].n)}</span><span><b class="serif" style="font-weight:400">${v}</b> <span class="nivel" style="font-size:6pt">${BANDA(v)}</span></span></figcaption></figure>`).join('')}</div>`))
    }
  }

  /* 4 · II: prioridades */
  if (d.objetivos.length) {
    P.push(pagina('Lo que te conviene cuidar', `
      <div class="apertura"><span class="rom">II</span><div><div class="kicker">Lo que te conviene cuidar</div><h2>${d.objetivos.length > 1 ? `${d.objetivos.length === 2 ? 'Dos' : 'Tres'} prioridades,<br>${d.elegidas ? 'elegidas por ti' : 'elegidas para ti'}` : (d.elegidas ? 'Una prioridad,<br>elegida por ti' : 'Una prioridad,<br>elegida para ti')}</h2><p class="lead">${d.elegidas ? 'Las que tú has elegido tratar primero. ' : ''}No porque el resto no importe, sino porque una rutina enfocada se sigue mejor y deja ver antes sus resultados.</p></div></div>
      ${d.objetivos.map((o, i) => `
      <article style="display:grid;grid-template-columns:22mm 1fr;gap:0 6mm;padding:5mm 0;border-top:.25mm solid var(--tinta)">
        <div class="serif" style="font-size:30pt;font-weight:300;color:var(--acento);line-height:1">0${i + 1}</div>
        <div><div class="et">${esc(A[o.aspecto].n)} · ${d.notas[o.aspecto]} / 100</div>
          <h3 style="font-size:16pt;margin-bottom:3.5mm">${esc(o.frase)}</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:3.5mm 8mm">
            <div><div class="et">Por qué es prioridad</div><p>${esc(o.porque)}</p></div>
            <div><div class="et">Qué puede hacer la cosmética</div><p>${esc(o.papel)}</p></div>
            <div><div class="et">Cómo lo trabajamos</div><p>${esc(o.con)}</p></div>
            ${o.plazo ? `<div><div class="et">Cuándo valorarlo</div><p>${esc(o.plazo)}</p></div>` : ''}
          </div></div>
      </article>`).join('')}
      ${fuertes.length ? `<div style="margin-top:auto;background:var(--panel);padding:5mm 6mm;display:grid;grid-template-columns:46mm 1fr;gap:6mm;align-items:center">
        <div><div class="et">Lo que ya está bien</div><div class="serif" style="font-size:13pt;line-height:1.2">${esc(may(lista(fuertes.map(([a]) => A[a].n.toLowerCase()))))}</div></div>
        <p style="font-size:8.8pt;color:var(--tinta-2)">${fuertes.length > 1 ? 'Estos aspectos están en buen estado.' : 'Este aspecto está en buen estado.'} Tu rutina los mantiene sin añadir nada específico: limpiar, hidratar y proteger del sol es lo que más los cuida.</p></div>` : ''}`))
  }

  /* 5 · III: ingredientes (dos por página) */
  const fichaIng = (g: AtlasDatos['ingredientes'][number]) => `<article style="border-top:.6mm solid var(--acento);padding-top:3.5mm">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4mm">
      <div><div class="et" style="color:var(--acento)">${esc(g.papel)}${g.cuando ? ' · ' + esc(g.cuando) : ''}</div><h3 style="font-size:18pt;margin-top:1mm">${esc(g.nombre)}</h3></div>
      <div style="display:flex;gap:1.5mm;flex-wrap:wrap;justify-content:flex-end;margin-top:1mm">${g.para.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:3.5mm 8mm;margin-top:4mm">
      <div><div class="et">Qué es</div><p>${esc(g.que)}</p></div>
      <div><div class="et">Qué dice la ciencia</div>${g.ciencia.length ? `<ul style="list-style:none;display:grid;gap:1mm">${g.ciencia.slice(0, 4).map((c) => `<li style="display:flex;justify-content:space-between;gap:3mm;border-bottom:.2mm solid var(--linea-2);padding-bottom:.8mm"><span>${esc(c.t)}</span><span class="peq" style="white-space:nowrap">${esc(c.nivel)}</span></li>`).join('')}</ul>` : `<p>${esc(g.hace)}</p>`}</div>
      <div style="grid-column:1/-1;background:var(--a-04);padding:3mm 4mm"><div class="et" style="color:var(--a-osc)">Por qué lo hemos elegido para ti</div><p>${esc(g.porque)}</p></div>
      <div><div class="et">Cuándo y cómo</div><p>${esc(g.uso)}</p>${g.dosis ? `<p class="peq" style="margin-top:1mm">Dosis estudiada: ${esc(g.dosis)}</p>` : ''}</div>
      <div><div class="et">Ten en cuenta</div><p>${esc(g.cuidado)}</p></div>
    </div>
    ${g.url ? `<p style="margin-top:2.5mm;font-size:8pt"><a class="enlace" href="${url(g.url)}">Ficha completa del ingrediente en Hugo’s Beauty Project →</a></p>` : ''}</article>`
  const ings = activos.length ? activos : d.ingredientes.slice(0, 2)
  for (let i = 0; i < ings.length; i += 2) {
    const apertura = i === 0 ? `<div class="apertura"><span class="rom">III</span><div><div class="kicker">Cómo lo vas a trabajar</div><h2>${ings.length > 1 ? 'Primero, los ingredientes' : 'Primero, el ingrediente'}</h2><p class="lead">Elegimos primero el ingrediente que encaja con tu piel y tus respuestas. Después, el producto que mejor lo lleva entre todos los analizados.</p></div></div>` : '<div class="kicker" style="margin-bottom:5mm">Tus ingredientes (sigue)</div>'
    P.push(pagina('Cómo lo vas a trabajar', apertura + `<div style="display:grid;gap:6mm">${ings.slice(i, i + 2).map(fichaIng).join('')}</div>`))
  }

  /* 6 · Rutina */
  const paso = (p: AtlasProducto, i: number) => {
    const act = !!p.activo && p.cat !== 'solar'
    return `<li style="display:grid;grid-template-columns:8mm 1fr;gap:3mm;padding:3mm 0;border-bottom:.2mm solid var(--linea-2)">
      <span class="serif" style="width:7mm;height:7mm;border-radius:50%;display:grid;place-items:center;font-size:9pt;${act ? 'background:var(--acento);color:var(--acento-tinta)' : 'border:.25mm solid var(--linea);color:var(--tinta-2)'}">${i + 1}</span>
      <div><div class="et" style="margin:0">${esc(p.paso)}</div><div style="font-size:9.5pt;font-weight:600;line-height:1.3">${esc(p.nombre)}</div><div class="peq">${esc(p.marca)}</div>
      ${act && p.frec ? `<div style="font-size:8pt;color:var(--a-osc);font-weight:600;margin-top:.8mm">${esc(p.frec)}</div>` : ''}
      <div style="font-size:8.2pt;color:var(--tinta-2);margin-top:.8mm">${esc(p.modo)}</div></div></li>`
  }
  const turno = (t: string, l: AtlasProducto[], ic: string) => `<div><div style="display:flex;align-items:center;gap:2.5mm;border-bottom:.25mm solid var(--tinta);padding-bottom:2mm">${ic}<b class="serif" style="font-weight:400;font-size:14pt">${t}</b><span class="peq" style="margin-left:auto">${l.length} pasos</span></div><ol style="list-style:none">${l.map(paso).join('')}</ol></div>`
  P.push(pagina('Tu rutina', `<div class="kicker">Tu rutina · ${esc(N.nombre)}</div><h2 style="margin:2mm 0 3mm">Paso a paso, mañana y noche</h2>
    <p class="lead" style="margin-bottom:7mm">Limpiar, tratar, hidratar y proteger, en este orden. En color, los pasos con activo. Total de la rutina: <b>${eur(N.total)}</b>.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9mm">${turno('Mañana', am, SOL)}${turno('Noche', pm, LUNA)}</div>`))

  /* 7 · Semana, calendario y consejos */
  {
    const semana = N.semana.length ? `<div><div class="grupo"><b>Tu semana</b><span>Qué activo toca cada noche</span></div>
      <div style="display:grid;grid-template-columns:38mm repeat(7,1fr);gap:1.6mm;align-items:center">
        <span></span>${DIAS.map((x) => `<span style="text-align:center;font-size:7.5pt;font-weight:600;color:var(--tinta-2)">${x}</span>`).join('')}
        ${N.semana.map((f) => `<div><div style="font-size:8.6pt;font-weight:600">${esc(f.activo)}</div><div class="peq">${esc(f.momento)}</div></div>` + f.dias.map((x) => `<div style="height:9mm;border-radius:1.2mm;display:grid;place-items:center;${x ? 'background:var(--acento);color:var(--acento-tinta)' : 'background:var(--panel);color:var(--tinta-3)'};font-size:7pt">${x ? '●' : '–'}</div>`).join('')).join('')}
      </div>
      <p class="peq" style="margin-top:2.5mm">Los días sin activo sigues con la base: limpiador, hidratante y, por la mañana, protector solar.</p></div>` : ''
    const calendario = `<div><div class="grupo"><b>Cómo empezar</b><span>Tu calendario</span></div>
      <div style="position:relative;display:grid;grid-template-columns:repeat(${N.calendario.length},1fr);gap:4mm">
        <div style="position:absolute;left:0;right:0;top:2.2mm;height:.3mm;background:var(--linea)"></div>
        ${N.calendario.map((c) => `<div style="position:relative"><div style="width:4.6mm;height:4.6mm;border-radius:50%;${c.hito ? 'background:var(--papel);border:.6mm solid var(--acento)' : 'background:var(--acento)'};box-shadow:0 0 0 1mm var(--papel)"></div>
          <div class="serif" style="font-size:11pt;margin-top:3mm;line-height:1.15">${esc(c.cuando)}</div><p style="font-size:8.2pt;color:var(--tinta-2);margin-top:1.2mm">${esc(c.que)}</p></div>`).join('')}
      </div></div>`
    const consejos = `<div class="grupo"><b>Consejos para tu rutina</b><span>Para sacarle partido</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm 9mm">${d.consejos.map(([t, x], i) => `<div style="display:grid;grid-template-columns:7mm 1fr"><span class="serif" style="color:var(--acento);font-size:10pt">0${i + 1}</span><div><b style="display:block;font-size:9.2pt;margin-bottom:.6mm">${esc(t)}</b><p style="color:var(--tinta-2);font-size:8.4pt">${esc(x)}</p></div></div>`).join('')}</div>`
    P.push(pagina('Tu rutina en el tiempo', `<div class="kicker">Tu rutina en el tiempo</div><h2 style="margin:2mm 0 7mm">Tu semana y tu calendario</h2>${semana}<div style="height:8mm"></div>${calendario}<div style="height:9mm"></div>${consejos}`))
  }

  /* 8 · Productos (cuatro por página) */
  const fichaProd = (p: AtlasProducto) => `<article style="border:.25mm solid var(--linea);border-radius:1.5mm;padding:3.5mm;display:grid;grid-template-columns:24mm 1fr;gap:4mm;break-inside:avoid">
    <div style="background:#fff;border:.2mm solid var(--linea-2);border-radius:1mm;height:30mm;display:grid;place-items:center;color:var(--a-osc);overflow:hidden">${p.foto ? `<img src="${url(p.foto)}" alt="" style="width:100%;height:100%;object-fit:contain;padding:1mm">` : `<div style="width:15mm">${icono(p.cat)}</div>`}</div>
    <div style="min-width:0">
      <div class="et" style="margin:0">${esc(p.paso)}</div>
      <div class="peq" style="color:var(--tinta-2);margin-top:.4mm">${esc(p.marca)}</div>
      <div class="serif" style="font-size:11pt;line-height:1.2;margin-top:.3mm">${esc(p.nombre)}</div>
      <div style="display:flex;gap:2mm;font-size:7.8pt;margin-top:.6mm">${p.ml ? `<span style="color:var(--tinta-3)">${p.ml} ml</span><span style="color:var(--tinta-3)">·</span>` : ''}<span style="font-weight:600">${eur(p.precio)}</span></div>
      <dl style="margin-top:2mm;display:grid;gap:1.2mm;font-size:7.8pt">
        <div><dt class="et" style="display:inline;margin-right:1.5mm">Para</dt><dd style="display:inline">${esc(p.para)}</dd></div>
        ${p.dosis ? `<div><dt class="et" style="display:inline;margin-right:1.5mm">Dosis</dt><dd style="display:inline">${esc(p.dosis)}</dd></div>` : ''}
        ${p.ademas ? `<div><dt class="et" style="display:inline;margin-right:1.5mm">Además</dt><dd style="display:inline">${esc(p.ademas)}</dd></div>` : ''}
        ${p.nota ? `<div><dt class="et" style="display:inline;margin-right:1.5mm">Nota de Hugo</dt><dd style="display:inline"><b>${String(p.nota.nota).replace('.', ',')}/10</b> para ${esc(PROBLEMA_WEB[p.nota.problema] ?? p.nota.problema.replace(/-/g, ' '))}</dd></div>` : ''}
        ${p.empate.length ? `<div><dt class="et" style="display:inline;margin-right:1.5mm">Igual de bueno</dt><dd style="display:inline">${p.empate.slice(0, 2).map((e) => `${esc(e.marca)} ${esc(e.nombre)}${e.precio != null ? ` (${eur(e.precio)})` : ''}`).join(' · ')}</dd></div>` : ''}
      </dl>
      ${p.url ? `<p style="margin-top:1.6mm;font-size:7.6pt"><a class="enlace" href="${url(p.url)}">INCI y análisis completo →</a>${p.comparar ? ` &nbsp;·&nbsp; <a class="enlace" href="${url(p.comparar)}">Compáralo con lo que usas →</a>` : ''}</p>` : ''}
    </div></article>`
  for (let i = 0; i < N.productos.length; i += 4) {
    P.push(pagina('Tus productos', `${i === 0 ? `<div class="kicker">Tus productos</div><h2 style="margin:2mm 0 3mm">Lo que vas a usar</h2>
      <p class="lead" style="margin-bottom:5mm">Han competido más de 3.500 productos de farmacia, cosmética coreana, perfumería y laboratorio. Estos son los que mejor encajan con tu piel por su fórmula completa, no por la marca. Puedes comprarlos donde prefieras.</p>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm">${N.productos.slice(i, i + 4).map(fichaProd).join('')}</div>
      <p class="peq" style="margin-top:3mm">Precios orientativos en tiendas de España el día del análisis. No vendemos productos ni cobramos de las marcas.</p>`))
  }

  /* 9 · Cierre */
  {
    const despues = N.despues.length ? `<div class="grupo"><b>Lo que dejamos para más adelante</b><span>Por ahora, no</span></div>
      <div style="display:grid;gap:3mm;margin-bottom:8mm">${N.despues.map(([t, x]) => `<div style="display:grid;grid-template-columns:52mm 1fr;gap:6mm"><b style="font-weight:600;font-size:9pt">${esc(t)}</b><p style="color:var(--tinta-2)">${esc(x)}</p></div>`).join('')}</div>` : ''
    const avisos = d.avisos.length || d.consultas.length ? `<div class="grupo"><b>Importante</b><span>Antes de empezar</span></div>
      <ul style="list-style:none;display:grid;gap:2.2mm;margin-bottom:8mm">${d.consultas.concat(d.avisos).slice(0, 6).map((t) => `<li style="display:grid;grid-template-columns:5mm 1fr;font-size:8.6pt"><span style="color:var(--acento)">●</span><span>${esc(t)}</span></li>`).join('')}</ul>` : ''
    P.push(pagina('Y ahora, a cuidarla', despues + avisos + `
      <div style="margin-top:auto;background:var(--acento);color:var(--acento-tinta);border-radius:1.5mm;padding:7mm 8mm;display:grid;grid-template-columns:1fr 58mm;gap:8mm;align-items:center">
        <div><div class="kicker" style="color:var(--verde)">Tu seguimiento</div><h2 style="color:inherit;font-size:20pt;margin:2mm 0 3mm">Repite el análisis en 8 a 12 semanas</h2>
        <p style="font-size:9pt;opacity:.92">Es lo que tarda la piel en dejar ver los cambios. Hazte la foto con la misma luz y sin maquillaje, y compara tus notas aspecto por aspecto con las de hoy.</p></div>
        <div style="background:var(--papel);color:var(--tinta);border-radius:1.2mm;padding:5mm;text-align:center"><div class="et">Tu próxima foto</div><div class="serif" style="font-size:11pt;line-height:1.25;margin:1.5mm 0;word-break:break-word">skinanalysis.<br>hugosbeautyproject<br>.com</div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9mm;margin-top:7mm;font-size:7.2pt;color:var(--tinta-3);line-height:1.55">
        <div>${LOGO(9)}<p style="margin-top:3mm">Más de 3.500 productos con su INCI revisado y un glosario de ingredientes explicado fácil en <span class="enlace">hugosbeautyproject.com</span>.</p></div>
        <div><div class="et">Tus datos</div><p>No guardamos tu foto ni tus respuestas: este informe solo existe en tu dispositivo. Estudio cosmético para orientar tu cuidado diario; no sustituye la consulta médica.</p></div>
      </div>`))
  }

  const total = P.length
  const paginas = P.map((h, i) => h.replace('{{N}}', `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`)).join('')
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tu estudio de piel · Hugo’s Skin Read</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<div class="barra"><span>Tu estudio de piel</span><button onclick="window.print()">Guardar en PDF</button></div>
<div id="doc" style="padding-top:60px">${paginas}</div>
<script>
// En el móvil, cada página A4 se encoge al ancho de la pantalla
function ajusta(){ var d=document.getElementById('doc'); var w=document.querySelector('.pg').offsetWidth; var z=Math.min(1,(document.documentElement.clientWidth-16)/w); d.style.zoom=z; }
window.addEventListener('resize', ajusta); ajusta();
</script></body></html>`
}
