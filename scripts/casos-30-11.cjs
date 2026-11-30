/* eslint-disable @typescript-eslint/no-require-imports */
/* Casos permanentes de los cambios del 30/11/2026 (Hugo): dosis desconocida, perfume en traza, decisiones del informe de casos 101-200 e Hito 2 de la biblioteca.
   Uso: node scripts/casos-30-11.cjs   → imprime cada comprobación y sale con código 1 si alguna falla. */
"use strict";
const L = require("./ciclos100/lib.cjs");
const M = L.cargar();
const { estado, lleva, aDosis, perfumeTraza, RETINOIDES } = M.AC;
const BASE = { id: "D30", arquetipo: "30-11", edad: "35-44", sexo: "mujer", embarazo: "no", receta: "no", reactiva: "nunca", retinoide: "nunca",
  notas: { acne: 70, poros: 60, brillo: 60, manchas: 55, tono: 62, arrugas: 55, firmeza: 62, textura: 60, rojez: 65, hidratacion: 60, ojeras: 70 } };
const caso = ov => { const c = JSON.parse(JSON.stringify(BASE)); Object.assign(c, ov); c.notas = Object.assign({}, BASE.notas, ov.notas || {}); return c; };
function correr(ov){
  const c = caso(ov), { r } = L.respuestas(c, M), out = {};
  const outs = M.motor.calcularNiveles(JSON.parse(JSON.stringify(r)), M.LISTA, L.NIVELES.map(([, n, pres]) => ({ productos: n, presupuesto: pres })));
  L.NIVELES.forEach(([k], i) => { out[k] = outs[i]; });
  return out;
}
const prods = o => o.productos.filter(p => p.id).map(p => ({ ...p, f: M.POR.get(p.id) }));
const textos = o => (o.avisos || []).concat((o.derivacion || []).map(d => d.texto));
let fallos = 0, total = 0;
const ok = (cond, txt) => { total++; if(!cond) fallos++; console.log(`${cond ? "✓" : "✗"} ${txt}`); };
const POR = id => M.LISTA.find(p => p.id === id);

// 1 · Dato desconocido no es dosis eficaz: dos sérums iguales salvo el % declarado; el declarado cubre más
{ const base = { id: "x", marca: "x", producto: "x", inci_completo: ["aqua", "glycerin", "niacinamide", "phenoxyethanol"], activos: [] };
  const dec = Object.assign({}, base, { activos: [{ inci: "niacinamide", pct_declarado: 4 }] });
  ok(estado(dec).niacinamida.estado === "declarada" && estado(base).niacinamida.estado !== "declarada", "Dosis: el estado distingue declarada de no declarada"); }

// 4 · Perfume en traza (T1-27)
{ const segle = POR("segle-clinical-gel-crema-despigmentante-clear-azelaic");
  ok(!!segle && perfumeTraza(segle), "Perfume en traza: el azelaico de Segle lleva el perfume al final, tras la línea del 1 %");
  ok(!perfumeTraza({ inci_completo: ["aqua", "parfum", "glycerin", "phenoxyethanol"] }), "Perfume en traza: un perfume delante de la línea del 1 % no es traza");
  ok(!perfumeTraza({ inci_completo: ["aqua", "glycerin", "parfum"] }), "Perfume en traza: sin línea del 1 % no se sabe y no cuenta"); }

// Decisión 1 · Methyldihydrojasmonate = perfume
{ const cica = POR("la-roche-posay-cicaplast-b5-serum");
  ok(!!cica && lleva(cica, "perfume"), "D1: Cicaplast B5 Sérum cuenta como perfumado (Methyldihydrojasmonate)");
  const o = correr({ reactiva: "siempre", notas: { rojez: 45, hidratacion: 50 } });
  for(const [k, x] of Object.entries(o)) ok(!prods(x).some(p => p.id === "la-roche-posay-cicaplast-b5-serum"), `D1 piel que reacciona siempre ${k}: sin Cicaplast B5 Sérum`); }

// Decisión 2 · manchas en fototipo claro o 65+
{ const o = correr({ fototipo: "II", notas: { manchas: 42 } });
  ok(textos(o.media).some(t => /dermatólogo te revise la piel una vez al año/.test(t)), "D2: fototipo II con manchas 42, aviso de revisión");
  const o2 = correr({ edad: "65+", notas: { manchas: 45 } });
  ok(textos(o2.media).some(t => /dermatólogo te revise la piel una vez al año/.test(t)), "D2: 65+ con manchas 45, aviso de revisión");
  const o3 = correr({ fototipo: "III", notas: { manchas: 45 } });
  ok(!textos(o3.media).some(t => /dermatólogo te revise la piel una vez al año/.test(t)), "D2: fototipo III con manchas 45, sin ese aviso"); }

// Decisión 4 · menores con granos y granos a partir de 65
{ const o = correr({ edad: "14-17", sexo: "hombre", notas: { acne: 48, brillo: 55, poros: 58 } });
  for(const [k, x] of Object.entries(o)){
    const sm = prods(x).filter(p => /^serum/.test(p.slot));
    ok(sm.length <= 1, `D4 menor con granos ${k}: como mucho un sérum (${sm.length})`);
    ok(sm.every(p => ["azelaico", "niacinamida"].some(a => aDosis(p.f, a)) && !RETINOIDES.concat(["glicolico", "lactico", "mandelico", "salicilico", "vitc_pura", "tranexamico", "thiamidol"]).some(a => aDosis(p.f, a))), `D4 menor con granos ${k}: el sérum es un antiacné suave`);
  }
  const o2 = correr({ edad: "65+", notas: { acne: 44, arrugas: 50 } });
  ok(textos(o2.media).some(t => /a partir de los 65 años muchas veces no son acné/.test(t)), "D4: granos a partir de 65, aviso de consulta"); }

// Decisión 5 · TRI-07 ya no dice «solo limpiador, crema y solar» a secas
{ const o = correr({ notas: { rojez: 45, hidratacion: 45, textura: 45 } });
  ok(!textos(o.completa).some(t => /^Las dos primeras semanas, solo limpiador, crema y solar/.test(t)), "D5: TRI-07 sin el aviso antiguo");
  ok(textos(o.completa).some(t => /Estrena los productos de uno en uno/.test(t)), "D5: TRI-07 con el aviso nuevo"); }

// Decisión 8 · «piel deshidratada» del cuestionario con la foto bien hidratada
{ const o = correr({ notas: { acne: 43, hidratacion: 63 } }), o2 = correr({ notas: { acne: 43, hidratacion: 50 } });
  ok(!!o.basica.productos.find(p => /^serum/.test(p.slot)), "D8: hidratación 63 y granos 43, la básica trata los granos"); void o2; }

// Decisión 9 · retinoide solo por poros con la piel deshidratada
{ const o = correr({ edad: "25-34", notas: { poros: 50, hidratacion: 40, arrugas: 80, textura: 75, acne: 75 } });
  for(const [k, x] of Object.entries(o)) ok(!prods(x).some(p => /^serum/.test(p.slot) && RETINOIDES.some(a => aDosis(p.f, a))), `D9 poros 50 e hidratación 40 ${k}: sin retinoide`); }

// Decisión 14 · aviso de retinoide en edad fértil
{ const o = correr({ edad: "35-44", notas: { arrugas: 45 } });
  const conRet = Object.values(o).filter(x => prods(x).some(p => RETINOIDES.some(a => aDosis(p.f, a))));
  ok(conRet.length > 0 && conRet.every(x => x.avisos.some(t => /buscas un embarazo o das el pecho/.test(t))), "D14: mujer de 35-44 con retinoide, aviso de embarazo y lactancia"); }

// Decisión 15 · foto con todas las notas muy bajas
{ const n = {}; for(const a of ["arrugas", "manchas", "textura", "rojez", "brillo", "firmeza", "hidratacion", "poros", "ojeras", "acne", "tono"]) n[a] = 30;
  const o = correr({ notas: n });
  ok(textos(o.basica).some(t => /repítela con luz de frente/.test(t)), "D15: todas las notas ≤40, aviso de repetir la foto"); }

// Primer retinoide: tampoco en la crema a dosis alta
for(const id of ["X06"]) void id;
{ const o = correr({ edad: "45-54", notas: { arrugas: 40, manchas: 38 } });
  for(const [k, x] of Object.entries(o)) for(const p of prods(x)){ const e = estado(p.f); ok(!((e.retinal && e.retinal.pct > .05) || (e.retinol && e.retinol.pct >= .3)), `Primer retinoide ${k}: ${p.slot} sin dosis alta`); } }

// Hito 2 · 3 urea: con reactividad «siempre» no entra ninguna urea; con «a veces», solo la declarada <5 %
{ const o = correr({ reactiva: "siempre", notas: { rojez: 45, hidratacion: 45 } });
  for(const [k, x] of Object.entries(o)) ok(!prods(x).some(p => p.slot !== "L" && lleva(p.f, "urea")), `H2-3 reactiva siempre ${k}: sin urea`);
  const o2 = correr({ reactiva: "a_veces", notas: { rojez: 45, hidratacion: 45 } });
  for(const [k, x] of Object.entries(o2)) for(const p of prods(x).filter(p => lleva(p.f, "urea"))){ const e = estado(p.f).urea; ok((e.estado === "declarada" && e.pct < 5) || e.estado === "tras_linea", `H2-3 reactiva a veces ${k}: urea solo baja (${p.id})`); } }

// Hito 2 · 12 embarazo: el primer sérum es un activo con datos
{ const o = correr({ embarazo: "embarazo", notas: { manchas: 45, acne: 55 } });
  const EMB = require("../src/server/motor/embarazo-lactancia.json").activos;
  for(const [k, x] of Object.entries(o)){ const s1 = prods(x).find(p => p.slot === "serum1");
    ok(!s1 || ["azelaico"].some(a => aDosis(s1.f, a)) || !Object.keys(EMB).some(a => EMB[a].embarazo === "sin_datos" && s1.activo === a), `H2-12 embarazo ${k}: sérum principal ${s1 ? s1.id : "ninguno"}`);
    ok(!prods(x).some(p => Object.keys(EMB).filter(a => EMB[a].embarazo === "evitar").some(a => aDosis(p.f, a) && p.slot !== "L")), `H2-12 embarazo ${k}: ningún activo «evitar» sin aclarado`); } }

// Hito 2 · 14 hialurónico sin arrugas; 23 regaliz por separado
{ const T = require("../src/server/motor/necesidades.json").ingredientes;
  ok(!("arrugas" in T.hialuronico.pesos), "H2-14: el hialurónico no suma en arrugas");
  ok(T.licochalcona && T.licochalcona.pesos.rojez && !T.licochalcona.pesos.manchas, "H2-23: licochalcona solo para la rojez");
  ok(T.glabridina && T.glabridina.pesos.manchas && !T.glabridina.pesos.rojez, "H2-23: glabridina solo para las manchas"); }

console.log(`\n${total} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
