import Link from 'next/link'
import Image from 'next/image'
import { Suspense } from 'react'
import { Camera, CaretDown, ChatCircleText, Drop, FilePdf, Flask, ListChecks, Sparkle, Storefront, Sun } from '@phosphor-icons/react/dist/ssr'
import { Logo } from '@/components/Logo'
import { VideoAnalisis } from '@/components/web/VideoAnalisis'
import { AntesDespues } from '@/components/web/AntesDespues'
import { BotonEmpezar } from './BotonEmpezar'
import { AvisoPago } from './AvisoPago'
import { notaPrecio } from '@/server/pagoOnline'

export const metadata = {
  title: 'Hugo’s Skin Read · Tu análisis de piel con IA',
  description: 'Hazte una foto con el móvil: la IA mide 11 aspectos de tu piel y te diseña una rutina entre más de 3.500 productos analizados por Hugo’s Beauty Project. Informe completo y rutina a medida.',
}

// Web para consumidora (Hugo, 30/11): lo más fácil y didáctica posible. Una sola acción: hacerse el análisis.

const PASOS: { n: string; t: string; d: string }[] = [
  { n: '1', t: 'Pagas y respondes unas preguntas', d: 'Tu edad, si estás embarazada, si usas algún tratamiento… Así la rutina es segura para ti. Menos de un minuto.' },
  { n: '2', t: 'Te haces una foto con el móvil', d: 'La cámara te guía con un óvalo y dispara sola cuando la luz y la posición están bien. Cara lavada y sin maquillaje.' },
  { n: '3', t: 'Recibes tu informe al momento', d: 'Cómo está tu piel, qué cuidar primero y tu rutina de mañana y noche, con cada producto explicado. Te lo descargas en PDF.' },
]

const RECIBES: { i: typeof Camera; t: string; d: string }[] = [
  { i: ListChecks, t: '11 aspectos de tu piel, de 0 a 100', d: 'Poros, brillo, manchas, luminosidad, arrugas, firmeza, textura, rojeces, hidratación, ojeras y granitos. Cuanto más alta la nota, mejor.' },
  { i: Sparkle, t: 'Qué cuidar primero', d: 'Las dos notas más bajas son tu prioridad. Nada de intentar arreglarlo todo a la vez.' },
  { i: Flask, t: 'Los ingredientes que te convienen', d: 'Y por qué, explicado en una frase. Niacinamida, retinal, vitamina C… solo los que necesitas.' },
  { i: Sun, t: 'Tu rutina de mañana y noche', d: 'Limpiar, tratar, hidratar y proteger. Nunca más de 6 productos, con un calendario de qué usar cada día.' },
  { i: Drop, t: 'Tu antes y después', d: 'Una simulación con IA de hacia dónde puede ir tu piel si la cuidas. Orientativa, no es una promesa.' },
  { i: FilePdf, t: 'Todo en un PDF', d: 'Tus fotos por zona, cada nota explicada y tu rutina paso a paso. Para guardarlo o llevarlo cuando vayas a comprar.' },
]

const PREGUNTAS: [string, string][] = [
  ['¿Es un diagnóstico médico?', 'No. Es un análisis cosmético orientativo hecho con inteligencia artificial. Si tus respuestas indican algo que conviene consultar, el informe te lo dice en lugar de recomendarte productos.'],
  ['¿Qué pasa con mi foto?', 'Se usa solo para hacer tu análisis y no la guardamos. La analiza Perfect Corp, la empresa de la IA, que según su política la borra en un plazo de 30 días.'],
  ['¿Tengo que comprar los productos?', 'No. No vendemos productos. La rutina es tuya: puedes comprarla donde quieras, toda o poco a poco.'],
  ['¿Qué productos recomienda?', 'Compiten más de 3.500 productos de la base de Hugo’s Beauty Project: farmacia, cosmética coreana, perfumería y marcas de laboratorio. Gana el que mejor encaja con tu piel por su fórmula completa (INCI) y la concentración de sus activos, no por la marca ni por el precio.'],
  ['¿Y si la foto sale mal?', 'La cámara te avisa si falta luz o está movida antes de enviarla. Además, cada pago incluye hasta 3 intentos.'],
  ['¿Necesito instalar algo?', 'No. Funciona en el navegador de tu móvil, con la cámara frontal.'],
]

export default function Inicio() {
  return (
    <div className="bg-papel">
      <Suspense fallback={null}><AvisoPago /></Suspense>
      <header className="sticky top-0 z-[var(--z-sticky-nav)] bg-papel border-b border-linea">
        <nav className="contenedor h-16 flex items-center gap-6" aria-label="Principal">
          <Link href="/piel" aria-label="Hugo’s Skin Read, inicio"><Logo /></Link>
          <div className="ml-auto flex items-center gap-6">
            <Link href="/piel/ejemplo" className="hidden sm:inline text-[0.9375rem] text-tinta-2 hover:text-tinta whitespace-nowrap">Ver un ejemplo</Link>
            <BotonEmpezar grande={false} />
          </div>
        </nav>
      </header>

      <main>
        {/* Portada */}
        <section className="contenedor pt-10 md:pt-16 pb-14">
          <div className="rejilla items-center gap-y-10">
            <div className="col-span-12 lg:col-span-5 grid gap-6">
              <h1 className="text-[clamp(2.4rem,4.2vw,3.75rem)] leading-[1.04] max-w-[14ch]">Tu piel, leída con una foto</h1>
              <p className="lead max-w-[36ch]">La IA mide 11 aspectos de tu piel y te diseña una rutina con los productos que mejor encajan con ella. Desde tu móvil, en unos minutos.</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <BotonEmpezar />
                <Link href="/piel/ejemplo" className="enlace whitespace-nowrap">Ver un informe de ejemplo</Link>
              </div>
              <p className="text-sm text-gris m-0">{notaPrecio()} Pago único, sin suscripción y sin instalar nada.</p>
            </div>
            <div className="col-span-12 lg:col-span-7"><VideoAnalisis /></div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como" className="pt-[var(--section-gap-s)] pb-[var(--section-gap)] border-t border-linea scroll-mt-16">
          <div className="contenedor">
            <h2 className="titulo-seccion">Así de fácil</h2>
            <ol className="mt-12 grid md:grid-cols-3 gap-x-[var(--gap-columns)] gap-y-10 list-none p-0 m-0">
              {PASOS.map((p) => (
                <li key={p.n} className="border-t border-tinta pt-6 grid gap-3 content-start">
                  <span className="cifra text-[3rem] leading-none text-marca">{p.n}</span>
                  <h3 className="text-xl font-medium m-0">{p.t}</h3>
                  <p className="text-gris m-0">{p.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Qué recibes */}
        <section className="pb-[var(--section-gap)]">
          <div className="contenedor">
            <div className="rejilla gap-y-10 border-t border-linea pt-[var(--section-gap-s)]">
              <div className="col-span-12 lg:col-span-5 grid gap-5 content-start">
                <h2 className="titulo-seccion">Qué recibes</h2>
                <figure className="m-0 grid gap-2 max-w-[26rem]">
                  <Image src="/ejemplos/mapas/foto.webp" alt="Ejemplo de foto analizada, con las zonas de la piel marcadas" width={900} height={1125} className="w-full h-auto rounded-[var(--radius-card)] bg-suave" />
                  <figcaption className="text-sm text-gris">Resultado real del análisis, sobre un rostro generado con IA.</figcaption>
                </figure>
              </div>
              <ul className="col-span-12 lg:col-span-7 grid sm:grid-cols-2 gap-x-[var(--gap-columns)] gap-y-8 list-none p-0 m-0 content-start">
                {RECIBES.map(({ i: Icono, t, d }) => (
                  <li key={t} className="grid gap-2 content-start">
                    <Icono size={28} className="text-marca" aria-hidden />
                    <h3 className="text-lg font-medium m-0">{t}</h3>
                    <p className="text-gris m-0">{d}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Antes y después */}
        <section className="pb-[var(--section-gap)]">
          <div className="contenedor">
            <div className="rejilla gap-y-10 items-center border-t border-linea pt-[var(--section-gap-s)]">
              <div className="col-span-12 lg:col-span-5 grid gap-5">
                <h2 className="titulo-seccion">Mira hacia dónde puede ir tu piel</h2>
                <p className="lead">Desliza sobre la foto. La IA simula tu piel trabajando lo que tu rutina cuida.</p>
                <p className="text-sm text-gris m-0">Simulación orientativa generada con IA sobre un rostro de ejemplo. No es un resultado garantizado.</p>
              </div>
              <div className="col-span-12 lg:col-span-5 lg:col-start-8 w-full max-w-[26rem] justify-self-center">
                <AntesDespues antes="/ejemplos/antes.jpg" despues="/ejemplos/despues.jpg" etiquetaDespues="Con tu rutina (simulación)" />
              </div>
            </div>
          </div>
        </section>

        {/* Por qué fiarte */}
        <section className="pb-[var(--section-gap)]">
          <div className="contenedor">
            <div className="border-t border-linea pt-[var(--section-gap-s)] grid gap-10">
              <h2 className="titulo-seccion">Hecho con criterio, no con publicidad</h2>
              <ul className="grid md:grid-cols-3 gap-x-[var(--gap-columns)] gap-y-8 list-none p-0 m-0">
                <li className="grid gap-2 content-start"><Flask size={28} className="text-marca" aria-hidden /><h3 className="text-lg font-medium m-0">Reglas de un biotecnólogo cosmético</h3><p className="text-gris m-0">Qué ingrediente, a qué concentración y con qué no mezclarlo: reglas escritas y revisadas una a una por un biotecnólogo especializado en cosmética.</p></li>
                <li className="grid gap-2 content-start"><Storefront size={28} className="text-marca" aria-hidden /><h3 className="text-lg font-medium m-0">Más de 3.500 productos analizados</h3><p className="text-gris m-0">Farmacia, coreana, perfumería… Cada uno con su INCI revisado. Gana el que mejor encaja, no quien paga más.</p></li>
                <li className="grid gap-2 content-start"><ChatCircleText size={28} className="text-marca" aria-hidden /><h3 className="text-lg font-medium m-0">Segura para ti</h3><p className="text-gris m-0">Si estás embarazada, usas un tratamiento o tu piel reacciona, la rutina se adapta. Y si algo conviene consultarlo, te lo decimos.</p></li>
              </ul>
            </div>
          </div>
        </section>

        {/* Preguntas */}
        <section id="preguntas" className="pb-[var(--section-gap)] scroll-mt-16">
          <div className="contenedor">
            <div className="rejilla gap-y-8 border-t border-linea pt-[var(--section-gap-s)]">
              <h2 className="col-span-12 lg:col-span-4 titulo-seccion">Preguntas frecuentes</h2>
              <div className="col-span-12 lg:col-span-7 lg:col-start-6 border-t border-tinta">
                {PREGUNTAS.map(([p, r]) => (
                  <details key={p} className="group border-b border-linea">
                    <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none text-lg font-medium">{p}<CaretDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary>
                    <p className="pb-5 text-gris m-0 max-w-[60ch]">{r}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Cierre */}
        <section className="pb-[var(--section-gap)]">
          <div className="contenedor">
            <div className="rounded-[var(--radius-card)] bg-marca-suave px-6 py-12 md:px-12 grid gap-5 justify-items-start">
              <h2 className="text-[clamp(1.75rem,2.5vw+1rem,2.75rem)] leading-tight max-w-[20ch] m-0">Antes de gastar 50 € a ciegas, descubre qué necesita tu piel</h2>
              <BotonEmpezar />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-linea">
        <div className="contenedor py-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gris">
          <span>© Hugo’s Skin Read</span>
          <Link href="/piel/privacidad" className="hover:text-tinta">Privacidad</Link>
          <Link href="/aviso-legal" className="hover:text-tinta">Aviso legal</Link>
        </div>
      </footer>
    </div>
  )
}
