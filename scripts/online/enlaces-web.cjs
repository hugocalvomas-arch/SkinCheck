/* eslint-disable @typescript-eslint/no-require-imports */
/* WEB PARA CONSUMIDORA: une cada producto del motor online con su ficha en hugosbeautyproject.com (Hugo, 30/11: «tienes una web llena de
   productos con INCI, explicación de ingredientes, problemas, puntuaciones… conéctalo»).
   Lee public/productos/datos.json del repo web-marca-personal (el buscador de la tienda: 3.412 productos con su nota por problema).
   Uso: node scripts/online/enlaces-web.cjs ../web-marca-personal   → src/server/motorOnline/web-hbp.json */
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

const porId = new Map(D.map(d => [d.i, d])), porMarca = {};
for(const d of D) (porMarca[marca(d.m)] = porMarca[marca(d.m)] || []).push({d, t: tok(d.n)});
const out = {}; let directo = 0, nombre = 0, sin = 0;
for(const p of TODOS){
  if(p.retirado || p.sin_verificar) continue;
  let d = porId.get(p.id) || porId.get(String(p.id).replace(/-base$/, ""));
  if(d) directo++;
  else {
    const t = tok(p.producto); let mejor = null, m = 0;
    for(const x of porMarca[marca(p.marca)] || []){ const j = jac(t, x.t); if(j > m){ m = j; mejor = x.d; } }
    if(mejor && m >= .6){ d = mejor; nombre++; } else { sin++; continue; }
  }
  // nota de Hugo por problema (0-10) y por qué, ordenadas de mayor a menor
  const notas = Object.entries(d.s || {}).map(([k, v]) => ({problema: k, nota: v.n, por_que: v.d})).sort((a, b) => b.nota - a.nota).slice(0, 4);
  out[p.id] = {slug: d.i, foto: d.c || null, notas};
}
fs.writeFileSync(path.join(ROOT, "src/server/motorOnline/web-hbp.json"), JSON.stringify(out));
console.log(JSON.stringify({enlazados: directo + nombre, por_id: directo, por_nombre: nombre, sin_ficha: sin}));
