/* eslint-disable @typescript-eslint/no-require-imports */
/* WEB PARA CONSUMIDORA: une cada producto del motor online con su ficha en hugosbeautyproject.com (Hugo, 30/11: «tienes una web llena de
   productos con INCI, explicación de ingredientes, problemas, puntuaciones… conéctalo»).
   Lee public/productos/datos.json del repo web-marca-personal (el buscador de la tienda: 3.412 productos con su nota por problema).
   Uso: node scripts/online/enlaces-web.cjs ../web-marca-personal  (con la rama de la tienda que se vaya a publicar)   → src/server/motorOnline/web-hbp.json */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const WEB = path.resolve(process.argv[2] || path.join(ROOT, "..", "web-marca-personal"));
const D = JSON.parse(fs.readFileSync(path.join(WEB, "public/productos/datos.json"), "utf8"));
const { TODOS } = require(path.join(ROOT, "src/server/motorOnline/catalogo.js"));

const sinTilde = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const STOP = new Set(["de", "la", "el", "para", "con", "y", "en", "piel", "ml", "spf", "50", "facial", "rostro", "the", "and", "for", "a", "sin"]);
const tok = t => new Set(sinTilde(t).replace(/[^a-z0-9+]+/g, " ").split(" ").filter(w => w.length > 1 && !STOP.has(w)));
const jac = (a, b) => { let i = 0; for(const x of a) if(b.has(x)) i++; return i / (a.size + b.size - i || 1); };
const ALIAS = {"eau thermale avene": "avene", "institut esthederm": "esthederm", "cantabria labs (endocare)": "endocare", "cumlaude": "cumlaude lab", "primaderm (singuladerm)": "primaderm"};
const marca = m => ALIAS[sinTilde(m)] || sinTilde(m);

// INCI de cada ficha de la web (lib/tienda/productos/*.json): para los que están con otro nombre
const INCI_WEB = new Map();
for(const f of fs.readdirSync(path.join(WEB, "lib/tienda/productos"))) for(const x of JSON.parse(fs.readFileSync(path.join(WEB, "lib/tienda/productos", f), "utf8"))) if(Array.isArray(x.inci)) INCI_WEB.set(x.id, x.inci);
const ing = s => sinTilde(s).replace(/\(.*?\)/g, "").replace(/\b(aqua|eau)\b/g, "water").replace(/[^a-z0-9]+/g, " ").trim();
const lista = l => (Array.isArray(l) ? l : String(l || "").split(",")).flatMap(x => String(x).split(" / ").slice(0, 1)).map(ing).filter(Boolean);
const cabeza = l => new Set(lista(l).slice(0, 15));
const familia = c => c === "spf" ? "solar" : c === "limpiador" ? "limpiador" : c === "contorno" ? "contorno" : "otro";
const familiaWeb = t => /solar/i.test(t) ? "solar" : /limpiador/i.test(t) ? "limpiador" : /contorno/i.test(t) ? "contorno" : "otro";
// Comprobados a mano (30/11): mismo producto en la web con otro nombre que no sale por nombre ni por INCI
const A_MANO = {
  "bioderma-hydrabio-h2o-solucion-micelar": "bioderma-hydrabio-h2o", "singuladerm-xpert-expression-cream-normal-dry-primaderm": "primaderm-xpert-expression-cream-normal-seca",
  "filorga-optim-eyes-contorno-de-ojos": "filorga-optim-eyes", "bioderma-sensibio-h2o-victoria-beckham": "bioderma-sensibio-h2o",
  "skinceuticals-tanico-descongestionante-blemish-age-toner-de-skinceuticals": "skinceuticals-blemish-age-toner", "skinceuticals-limpiador-facial-exfoliante-blemish-age-cleanser-de-skinceuticals": "skinceuticals-blemish-age-cleanser",
  "neostrata-firming-skin-active-tritherapy-lifting-serum": "neostrata-tri-therapy-lifting-serum", "weleda-exo-boost-double-serum": "weleda-exo-boost-doble-serum-redensificante",
  "vichy-normaderm-phytosolution": "vichy-normaderm-phytosolution-doble-correccion", "medik8-retinol-3tr-serum": "medik8-intelligent-retinol-3tr",
  "medik8-press-and-clear-2-bha-tonic": "medik8-press-clear", "skinceuticals-a-g-e-interrupter-advanced-cream-for-mature-skin-types": "skinceuticals-a-g-e-interrupter-advanced",
  "svr-physiopure": "svr-physiopure-gel-moussant", "neostrata-clarify-hidratacion-ligera-spf40": "neostrata-clarify-sheer-hydration-spf-40",
  "la-roche-posay-eau-micellaire-ultra": "la-roche-posay-agua-micelar-ultra-pieles-reactivas", "la-roche-posay-hyalu-b5-serum": "la-roche-posay-hyalu-b5-suractivated-serum",
  "sesderma-azelac-moisturizing-gel": "sesderma-azelac-gel-hidratante",
};
// Productos que la tienda sacó a pendientes por no tener foto real (Hugo, 03/12): su ficha no existe y no se buscan parecidos,
// porque el parecido sería otro producto (p. ej. el contorno de ojos en lugar del sérum)
const SIN_FICHA = new Set();
const PEND = path.join(WEB, "lib/tienda/pendientes");
if(fs.existsSync(PEND)) for(const f of fs.readdirSync(PEND).filter(f => f.endsWith(".json"))){
  const j = JSON.parse(fs.readFileSync(path.join(PEND, f), "utf8"));
  for(const x of Array.isArray(j) ? j : []) if(x && x.id && (x.revision || []).some(r => /vuelve a pendientes/.test(r))) SIN_FICHA.add(x.id);
}
const porId = new Map(D.map(d => [d.i, d])), porMarca = {};
for(const d of D) (porMarca[marca(d.m)] = porMarca[marca(d.m)] || []).push({d, t: tok(d.n), c: INCI_WEB.has(d.i) ? cabeza(INCI_WEB.get(d.i)) : null});
// La marca del motor y, si el nombre empieza por una marca de la web (Heliocare, NeoRetin…), también esa
const candidatos = p => { const w = sinTilde(p.producto).split(/\s+/)[0]; return (porMarca[marca(p.marca)] || []).concat(w !== marca(p.marca) && porMarca[w] ? porMarca[w] : []); };
const out = {}; let directo = 0, nombre = 0, inci = 0, sin = 0;
for(const p of TODOS){
  if(p.retirado || p.sin_verificar) continue;
  let d = porId.get(p.id) || porId.get(String(p.id).replace(/-base$/, "")) || porId.get(A_MANO[p.id]);
  if(d) directo++;
  else if(SIN_FICHA.has(p.id)){ sin++; continue; }
  else {
    const t = tok(p.producto); let mejor = null, m = 0;
    for(const x of candidatos(p)){ const j = jac(t, x.t); if(j > m){ m = j; mejor = x.d; } }
    if(mejor && m >= .6){ d = mejor; nombre++; }
    else {
      // Misma marca y mismos primeros ingredientes: es el mismo producto con otro nombre
      const c = cabeza(p.inci_completo); let mi = null, mj = 0;
      // o, si no, la misma fórmula (≥ 90 % de los primeros ingredientes) del mismo tipo con otro nombre comercial; ≥ 70 % si el nombre se parece
      const fam = familia(p.categoria);
      if(c.size >= 8) for(const x of candidatos(p)){
        if(!x.c || x.c.size < 8 || familiaWeb(x.d.t) !== fam) continue;
        const j = jac(c, x.c), jn = jac(t, x.t);
        if((j >= .9 || (j >= .7 && jn >= .2)) && j + jn / 10 > mj){ mj = j + jn / 10; mi = x.d; }
      }
      if(mi){ d = mi; inci++; } else { sin++; continue; }
    }
  }
  // nota de Hugo por problema (0-10) y por qué, ordenadas de mayor a menor
  const notas = Object.entries(d.s || {}).map(([k, v]) => ({problema: k, nota: v.n, por_que: v.d})).sort((a, b) => b.nota - a.nota).slice(0, 4);
  out[p.id] = {slug: d.i, foto: d.c || null, notas};
}
fs.writeFileSync(path.join(ROOT, "src/server/motorOnline/web-hbp.json"), JSON.stringify(out));
console.log(JSON.stringify({enlazados: directo + nombre + inci, por_id: directo, por_nombre: nombre, por_inci: inci, sin_ficha: sin}));
