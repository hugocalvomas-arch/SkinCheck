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

// Logo de Hugo’s Skin Read (OUTPUTS/skincheck/logo/final/HugosSkinRead_logo_color.svg, sin metadatos)
const LOGO = (alto = 9) => `<svg style="height:${alto}mm;width:auto;display:block" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 428.3 78"><g transform="scale(0.78)"><path d="M10 25 V10 H25 M75 10 H90 V25 M90 75 V90 H75 M25 90 H10 V75" fill="none" stroke="#0F3E4C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 12 C49 14 56 22 57 33 C57.4 36.5 56 38.5 56.4 41 C59 45 63 49.5 66.5 53.8 C67.3 55 66.5 56.6 64.8 56.8 L60.2 57.4 C61.6 58.6 62.6 60 61.6 61.4 C60.9 62.2 59.6 62.5 59.8 63.3 C61.4 64.8 61 67 58.6 68.2 C57.2 69 56.6 70.2 57.6 72 C58.6 74.2 58.2 77.4 55 78.6 C51.6 79.6 48.4 79.6 46.6 81.6 C45.4 83.2 45 86.5 45 90" fill="none" stroke="#0F3E4C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M49.5 45.5 Q52.5 47 55 45.6" fill="none" stroke="#0F3E4C" stroke-width="2.6" stroke-linecap="round"/><rect x="18" y="44.2" width="64" height="3.6" rx="1.8" fill="#35BFAE"/><circle cx="57.2" cy="46" r="3.6" fill="#35BFAE"/></g><path d="M99.772 55.1V23.176000000000002H104.096V55.1ZM120.38 55.1V23.176000000000002H124.70400000000001V55.1ZM102.716 40.564V36.608000000000004H121.438V40.564Z M139.424 55.56Q136.71 55.56 134.571 54.341Q132.432 53.122 131.236 50.96Q130.04 48.798 130.04 45.946V33.25H134.18V45.762Q134.18 47.556000000000004 134.801 48.867000000000004Q135.422 50.178000000000004 136.618 50.868Q137.814 51.558 139.424 51.558Q141.862 51.558 143.242 50.016999999999996Q144.62199999999999 48.476 144.62199999999999 45.762V33.25H148.762V45.946Q148.762 48.798 147.566 50.96Q146.37 53.122 144.277 54.341Q142.184 55.56 139.424 55.56Z M162.46999999999997 64.714Q159.112 64.714 156.51299999999998 63.472Q153.914 62.230000000000004 152.35 59.976L155.01799999999997 57.262Q156.35199999999998 58.964 158.19199999999998 59.861000000000004Q160.03199999999998 60.758 162.56199999999998 60.758Q165.92 60.758 167.875 58.987Q169.82999999999998 57.216 169.82999999999998 54.226V48.798L170.56599999999997 43.876000000000005L169.82999999999998 39.0V33.25H173.96999999999997V54.226Q173.96999999999997 57.354 172.52099999999996 59.7Q171.07199999999997 62.046 168.47299999999998 63.379999999999995Q165.874 64.714 162.46999999999997 64.714ZM162.46999999999997 54.732Q159.48 54.732 157.111 53.306Q154.742 51.88 153.362 49.373000000000005Q151.982 46.866 151.982 43.738Q151.982 40.61 153.362 38.149Q154.742 35.688 157.111 34.239000000000004Q159.48 32.790000000000006 162.46999999999997 32.790000000000006Q165.046 32.790000000000006 167.024 33.80200000000001Q169.00199999999998 34.814 170.17499999999998 36.631Q171.34799999999998 38.448 171.44 40.886V46.682Q171.302 49.074 170.129 50.891Q168.956 52.708 166.978 53.72Q165.0 54.732 162.46999999999997 54.732ZM163.29799999999997 50.822Q165.32199999999997 50.822 166.863 49.948Q168.404 49.074 169.23199999999997 47.487Q170.05999999999997 45.900000000000006 170.05999999999997 43.784000000000006Q170.05999999999997 41.668 169.20899999999997 40.081Q168.35799999999998 38.494 166.83999999999997 37.597Q165.32199999999997 36.7 163.25199999999998 36.7Q161.182 36.7 159.618 37.597Q158.05399999999997 38.494 157.15699999999998 40.081Q156.26 41.668 156.26 43.738Q156.26 45.808 157.15699999999998 47.418Q158.05399999999997 49.028 159.64099999999996 49.925Q161.22799999999998 50.822 163.29799999999997 50.822Z M189.10399999999998 55.56Q185.884 55.56 183.308 54.042Q180.73199999999997 52.524 179.214 49.925Q177.696 47.326 177.696 44.106Q177.696 40.932 179.214 38.379000000000005Q180.73199999999997 35.826 183.308 34.30800000000001Q185.884 32.790000000000006 189.10399999999998 32.790000000000006Q192.278 32.790000000000006 194.877 34.285000000000004Q197.476 35.78 198.99399999999997 38.356Q200.51199999999997 40.932 200.51199999999997 44.106Q200.51199999999997 47.326 198.99399999999997 49.925Q197.476 52.524 194.877 54.042Q192.278 55.56 189.10399999999998 55.56ZM189.10399999999998 51.558Q191.17399999999998 51.558 192.784 50.592Q194.39399999999998 49.626000000000005 195.31399999999996 47.947Q196.23399999999998 46.268 196.23399999999998 44.106Q196.23399999999998 41.99 195.291 40.334Q194.34799999999998 38.678 192.76099999999997 37.735Q191.17399999999998 36.792 189.10399999999998 36.792Q187.034 36.792 185.42399999999998 37.735Q183.814 38.678 182.894 40.334Q181.974 41.99 181.974 44.106Q181.974 46.268 182.894 47.947Q183.814 49.626000000000005 185.42399999999998 50.592Q187.034 51.558 189.10399999999998 51.558Z M201.202 33.342 204.054 27.868000000000002 205.52599999999998 27.500000000000004Q205.296 28.006 204.951 28.328000000000003Q204.606 28.650000000000002 204.1 28.650000000000002Q203.134 28.650000000000002 202.329 27.845000000000002Q201.524 27.040000000000003 201.524 25.844Q201.524 24.556 202.421 23.636000000000003Q203.31799999999998 22.716 204.606 22.716Q205.802 22.716 206.72199999999998 23.636000000000003Q207.642 24.556 207.642 25.844Q207.642 26.35 207.435 27.063000000000002Q207.22799999999998 27.776000000000003 206.63 28.926000000000002L203.594 34.63Z M215.784 55.56Q213.944 55.56 212.31099999999998 55.077Q210.678 54.594 209.298 53.697Q207.918 52.800000000000004 206.906 51.558L209.57399999999998 48.89Q210.76999999999998 50.362 212.334 51.075Q213.898 51.788000000000004 215.82999999999998 51.788000000000004Q217.762 51.788000000000004 218.82 51.121Q219.878 50.454 219.878 49.258Q219.878 48.062 219.027 47.394999999999996Q218.176 46.728 216.84199999999998 46.291Q215.50799999999998 45.854 214.01299999999998 45.417Q212.518 44.980000000000004 211.184 44.290000000000006Q209.85 43.6 208.999 42.403999999999996Q208.148 41.208 208.148 39.230000000000004Q208.148 37.252 209.11399999999998 35.803Q210.07999999999998 34.354 211.805 33.572Q213.53 32.790000000000006 215.968 32.790000000000006Q218.54399999999998 32.790000000000006 220.545 33.687000000000005Q222.546 34.584 223.834 36.378L221.166 39.04600000000001Q220.24599999999998 37.85 218.88899999999998 37.206Q217.53199999999998 36.562 215.82999999999998 36.562Q214.036 36.562 213.09300000000002 37.183Q212.15 37.804 212.15 38.908Q212.15 40.012 212.978 40.61Q213.80599999999998 41.208 215.16299999999998 41.622Q216.51999999999998 42.036 217.992 42.473Q219.464 42.910000000000004 220.798 43.646Q222.132 44.382000000000005 222.983 45.624Q223.834 46.866 223.834 48.89Q223.834 51.972 221.649 53.766000000000005Q219.464 55.56 215.784 55.56Z" fill="#5E7686"/><path d=" M245.27 55.56Q241.452 55.56 238.784 54.18000000000001Q236.116 52.800000000000004 234.0 50.132000000000005L237.588 46.544000000000004Q238.922 48.476 240.762 49.557Q242.602 50.638000000000005 245.454 50.638000000000005Q248.122 50.638000000000005 249.709 49.534000000000006Q251.296 48.43 251.296 46.498000000000005Q251.296 44.888000000000005 250.468 43.876000000000005Q249.64 42.864000000000004 248.283 42.197Q246.926 41.53 245.293 41.001000000000005Q243.66 40.472 242.027 39.80500000000001Q240.394 39.138000000000005 239.037 38.126000000000005Q237.68 37.114000000000004 236.852 35.504000000000005Q236.024 33.894000000000005 236.024 31.41Q236.024 28.558000000000003 237.42700000000002 26.557000000000002Q238.83 24.556 241.222 23.498000000000005Q243.614 22.440000000000005 246.558 22.440000000000005Q249.732 22.440000000000005 252.239 23.682000000000002Q254.746 24.924000000000003 256.31 26.856L252.722 30.444000000000003Q251.342 28.880000000000003 249.847 28.121000000000002Q248.352 27.362000000000002 246.42000000000002 27.362000000000002Q244.028 27.362000000000002 242.671 28.328000000000003Q241.314 29.294 241.314 31.042Q241.314 32.514 242.142 33.411Q242.97 34.30800000000001 244.327 34.929Q245.684 35.55 247.317 36.102000000000004Q248.95 36.654 250.583 37.34400000000001Q252.216 38.034000000000006 253.573 39.115Q254.93 40.196 255.758 41.897999999999996Q256.586 43.6 256.586 46.176Q256.586 50.5 253.52700000000002 53.03Q250.46800000000002 55.56 245.27 55.56Z M274.296 55.1 264.95799999999997 43.83 274.25 33.02H280.27599999999995L269.604 45.164L269.834 42.266000000000005L280.736 55.1ZM260.26599999999996 55.1V21.980000000000004H265.32599999999996V55.1Z M282.06999999999994 55.1V33.02H287.12999999999994V55.1ZM284.59999999999997 28.972Q283.31199999999995 28.972 282.46099999999996 28.098Q281.60999999999996 27.224 281.60999999999996 25.936000000000003Q281.60999999999996 24.648000000000003 282.46099999999996 23.774Q283.31199999999995 22.9 284.59999999999997 22.9Q285.93399999999997 22.9 286.76199999999994 23.774Q287.59 24.648000000000003 287.59 25.936000000000003Q287.59 27.224 286.76199999999994 28.098Q285.93399999999997 28.972 284.59999999999997 28.972Z M307.00199999999995 55.1V42.358000000000004Q307.00199999999995 40.150000000000006 305.59899999999993 38.724000000000004Q304.19599999999997 37.298 301.98799999999994 37.298Q300.51599999999996 37.298 299.366 37.942Q298.21599999999995 38.586 297.57199999999995 39.736000000000004Q296.92799999999994 40.886 296.92799999999994 42.358000000000004L294.94999999999993 41.254000000000005Q294.94999999999993 38.724000000000004 296.054 36.769000000000005Q297.15799999999996 34.814 299.11299999999994 33.687Q301.068 32.56 303.506 32.56Q305.98999999999995 32.56 307.9219999999999 33.825Q309.8539999999999 35.09 310.95799999999997 37.091Q312.06199999999995 39.092 312.06199999999995 41.254000000000005V55.1ZM291.86799999999994 55.1V33.02H296.92799999999994V55.1Z" fill="#0F3E4C"/><path d=" M328.806 41.208V37.574H337.45399999999995Q340.26 37.574 341.778 36.147999999999996Q343.296 34.722 343.296 32.284000000000006Q343.296 29.984 341.801 28.466Q340.306 26.948 337.49999999999994 26.948H328.806V23.176000000000002H337.638Q340.674 23.176000000000002 342.928 24.349000000000004Q345.18199999999996 25.522000000000002 346.40099999999995 27.546Q347.61999999999995 29.57 347.61999999999995 32.192Q347.61999999999995 34.906000000000006 346.40099999999995 36.93000000000001Q345.18199999999996 38.954 342.928 40.081Q340.674 41.208 337.638 41.208ZM325.90799999999996 55.1V23.176000000000002H330.23199999999997V55.1ZM344.308 55.1 332.71599999999995 40.794000000000004 336.80999999999995 39.368 349.782 55.1Z M362.018 55.56Q358.75199999999995 55.56 356.13 54.065Q353.508 52.57 351.99 49.994Q350.472 47.418 350.472 44.152Q350.472 40.932 351.967 38.356Q353.462 35.78 356.015 34.285000000000004Q358.568 32.790000000000006 361.74199999999996 32.790000000000006Q364.77799999999996 32.790000000000006 367.101 34.17Q369.424 35.55 370.735 37.988Q372.046 40.426 372.046 43.508Q372.046 43.968 372.0 44.497Q371.95399999999995 45.026 371.816 45.716H353.36999999999995V42.266000000000005H369.60799999999995L368.09 43.6Q368.09 41.392 367.308 39.851Q366.52599999999995 38.31 365.09999999999997 37.459Q363.674 36.608000000000004 361.65 36.608000000000004Q359.534 36.608000000000004 357.924 37.528000000000006Q356.31399999999996 38.448 355.43999999999994 40.104Q354.566 41.760000000000005 354.566 44.014Q354.566 46.314 355.486 48.039Q356.40599999999995 49.764 358.10799999999995 50.707Q359.80999999999995 51.65 362.018 51.65Q363.85799999999995 51.65 365.39899999999994 51.006Q366.93999999999994 50.362 368.044 49.074L370.712 51.788000000000004Q369.14799999999997 53.628 366.871 54.594Q364.59399999999994 55.56 362.018 55.56Z M384.92599999999993 55.56Q381.936 55.56 379.49799999999993 54.065Q377.05999999999995 52.57 375.6569999999999 49.994Q374.25399999999996 47.418 374.25399999999996 44.198Q374.25399999999996 40.978 375.6569999999999 38.402Q377.05999999999995 35.826 379.4749999999999 34.30800000000001Q381.88999999999993 32.790000000000006 384.92599999999993 32.790000000000006Q387.40999999999997 32.790000000000006 389.36499999999995 33.825Q391.31999999999994 34.86 392.51599999999996 36.677Q393.71199999999993 38.494 393.84999999999997 40.886V47.464Q393.71199999999993 49.81 392.539 51.650000000000006Q391.366 53.49 389.41099999999994 54.525000000000006Q387.45599999999996 55.56 384.92599999999993 55.56ZM385.61599999999993 51.65Q388.698 51.65 390.58399999999995 49.557Q392.46999999999997 47.464 392.46999999999997 44.198Q392.46999999999997 41.944 391.61899999999997 40.265Q390.768 38.586 389.20399999999995 37.643Q387.63999999999993 36.7 385.56999999999994 36.7Q383.49999999999994 36.7 381.91299999999995 37.666000000000004Q380.32599999999996 38.632000000000005 379.429 40.31100000000001Q378.532 41.99 378.532 44.152Q378.532 46.36 379.429 48.039Q380.32599999999996 49.718 381.9359999999999 50.684Q383.54599999999994 51.65 385.61599999999993 51.65ZM392.19399999999996 55.1V49.212L392.97599999999994 43.876000000000005L392.19399999999996 38.586V33.25H396.37999999999994V55.1Z M410.7319999999999 55.56Q407.6959999999999 55.56 405.3039999999999 54.065Q402.9119999999999 52.57 401.5089999999999 49.994Q400.10599999999994 47.418 400.10599999999994 44.198Q400.10599999999994 40.978 401.5089999999999 38.402Q402.9119999999999 35.826 405.3039999999999 34.30800000000001Q407.6959999999999 32.790000000000006 410.7319999999999 32.790000000000006Q413.16999999999996 32.790000000000006 415.1479999999999 33.825Q417.1259999999999 34.86 418.3449999999999 36.677Q419.5639999999999 38.494 419.70199999999994 40.886V47.464Q419.5639999999999 49.81 418.36799999999994 51.650000000000006Q417.1719999999999 53.49 415.19399999999996 54.525000000000006Q413.21599999999995 55.56 410.7319999999999 55.56ZM411.4219999999999 51.65Q413.4919999999999 51.65 415.0329999999999 50.684Q416.57399999999996 49.718 417.448 48.039Q418.32199999999995 46.36 418.32199999999995 44.198Q418.32199999999995 41.944 417.42499999999995 40.288000000000004Q416.5279999999999 38.632000000000005 414.9869999999999 37.666000000000004Q413.4459999999999 36.7 411.3759999999999 36.7Q409.3059999999999 36.7 407.74199999999996 37.666000000000004Q406.17799999999994 38.632000000000005 405.28099999999995 40.31100000000001Q404.38399999999996 41.99 404.38399999999996 44.152Q404.38399999999996 46.36 405.28099999999995 48.039Q406.17799999999994 49.718 407.76499999999993 50.684Q409.3519999999999 51.65 411.4219999999999 51.65ZM422.2319999999999 55.1H418.04599999999994V49.212L418.8279999999999 43.876000000000005L418.04599999999994 38.586V22.256H422.2319999999999Z" fill="#5E7686"/></svg>`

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
