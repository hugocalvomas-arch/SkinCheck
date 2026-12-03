'use client'
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, ShieldCheck, WarningCircle } from '@phosphor-icons/react'
import { Logo } from '@/components/Logo'
import { Analizando, Bloque, Camara, Estilos } from '@/app/kiosko/[id]/Kiosko'
import { Informe } from '@/app/kiosko/[id]/Resultados'
import type { Pregunta as PreguntaCuestionario, Respuestas } from '@/lib/cuestionario'
import { NOMBRE_ASPECTO, OPCIONES_EDAD, ordenFoto, prioridadesSugeridas, visiblesOnline } from '@/lib/testOnline'
import { AVISO_ONLINE } from '@/lib/privacidad'
import { estadoPago, fotoOnline, rutinaOnline } from '../acciones'
import { PreguntaTest } from './PreguntaTest'

// Recorrido de la web para consumidora, en su móvil (Hugo, 30/11): permiso → edad → foto → sus 11 notas →
// elige qué tratar primero → preguntas solo de eso + seguridad + presupuesto → rutina e informe.
// Misma cámara que el iPad; preguntas y motor propios de la web para consumidora (motorOnline).
type Paso = 'comprobando' | 'sin_pago' | 'agotado' | 'aviso' | 'edad' | 'menor' | 'camara' | 'analizando' | 'notas' | 'preguntas' | 'calculando' | 'resultado'

export function Recorrido({ sesion }: { sesion: string }) {
  const [paso, setPaso] = useState<Paso>('comprobando')
  const [i, setI] = useState(0)
  const [resp, setResp] = useState<Respuestas>({})
  const [acepta, setAcepta] = useState(false)
  const [foto, setFoto] = useState<string | null>(null)
  const [analisis, setAnalisis] = useState<{ foto: any; firma: string; prueba: boolean } | null>(null)
  const [res, setRes] = useState<any>(null)
  const [error, setError] = useState('')
  const [, start] = useTransition()
  const router = useRouter()

  useEffect(() => {
    estadoPago(sesion).then((e) => setPaso(!e.pagado ? 'sin_pago' : e.quedan <= 0 ? 'agotado' : 'aviso'))
  }, [sesion])

  // Al recargar o cerrar se perdería el análisis (no se guarda): se avisa
  useEffect(() => {
    if (!['analizando', 'notas', 'preguntas', 'calculando', 'resultado'].includes(paso)) return
    const aviso = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', aviso)
    return () => window.removeEventListener('beforeunload', aviso)
  }, [paso])

  // Las preguntas visibles dependen de las prioridades elegidas y de lo ya contestado
  const lista = visiblesOnline(resp)
  const q = lista[Math.min(i, lista.length - 1)]
  const fotoVista = analisis?.prueba ? '/ejemplos/mapas/foto.webp' : foto

  function responder(v: string | string[]) {
    const r: Respuestas = { ...resp, [q.id]: v }
    // Respuestas de preguntas que ya no salen: fuera (al cambiar una respuesta anterior)
    const vis = new Set(visiblesOnline(r).map((x) => x.id).concat(['edad_tramo', '_notas']))
    for (const k of Object.keys(r)) if (!vis.has(k)) delete r[k]
    setResp(r)
    const nueva = visiblesOnline(r), k = nueva.findIndex((x) => x.id === q.id) + 1
    if (k < nueva.length) return setI(k)
    calcular(r)
  }

  function analizar(b64: string) {
    setError('')
    setPaso('analizando')
    start(async () => {
      const r: any = await fotoOnline(sesion, b64, acepta, resp.edad_tramo)
      if ('error' in r) {
        setError(r.quedan != null ? `${r.error} Te quedan ${r.quedan} ${r.quedan === 1 ? 'intento' : 'intentos'}.` : r.error)
        setPaso(r.quedan === 0 ? 'agotado' : 'camara')
        return
      }
      setAnalisis({ foto: r.foto, firma: r.firma, prueba: !!r.prueba })
      // Las dos notas más bajas vienen marcadas como prioridad; la persona puede cambiarlas
      setResp((x) => ({ edad_tramo: x.edad_tramo, _notas: r.foto.ui ?? {}, prioridad: prioridadesSugeridas(r.foto.ui) }))
      setI(0)
      setPaso('notas')
    })
  }

  function calcular(r: Respuestas) {
    if (!analisis) return
    setError('')
    setPaso('calculando')
    start(async () => {
      const x: any = await rutinaOnline(sesion, r, analisis.foto, analisis.firma)
      if ('error' in x) { setError(x.error); setPaso('preguntas'); return }
      setRes(x)
      setPaso('resultado')
    })
  }

  return (
    <div className="kiosko min-h-[100dvh] bg-papel text-tinta font-sans flex flex-col">
      <Estilos />
      <header className="h-14 shrink-0 flex items-center gap-3 px-4 md:px-10 border-b border-[var(--k-line)] bg-papel">
        <Link href="/piel" aria-label="Inicio"><Logo /></Link>
        <span className="text-sm text-[var(--k-muted)] pl-3 border-l border-[var(--k-line)]">Tu análisis de piel</span>
      </header>
      <main key={paso + i} className={`flex-1 flex ${paso === 'resultado' ? '' : 'entrar'}`}>
        {paso === 'comprobando' && <Bloque><p className="texto">Comprobando tu pago…</p></Bloque>}
        {paso === 'sin_pago' && (
          <Bloque>
            <WarningCircle size={40} className="text-[var(--k-warn)]" />
            <h2 className="titulo">No encontramos tu pago</h2>
            <p className="texto max-w-xl">Si acabas de pagar, espera unos segundos y recarga la página. Si el problema sigue, escríbenos y lo revisamos.</p>
            <Link href="/piel" className="boton">Volver al inicio</Link>
          </Bloque>
        )}
        {paso === 'agotado' && (
          <Bloque>
            <h2 className="titulo">Has usado los intentos de este pago</h2>
            <p className="texto max-w-xl">{error || 'Cada pago incluye hasta 3 intentos de foto.'} Si la foto no ha salido bien por un problema nuestro, escríbenos y lo revisamos.</p>
            <Link href="/piel" className="boton">Volver al inicio</Link>
          </Bloque>
        )}
        {paso === 'aviso' && (
          <Bloque>
            <h2 className="titulo max-w-2xl">Antes de empezar</h2>
            <ul className="w-full max-w-2xl grid list-none p-0 m-0 border-t border-[var(--k-text)]">
              {AVISO_ONLINE.map((t) => (
                <li key={t} className="flex gap-4 py-4 border-b border-[var(--k-line)] text-lg leading-relaxed"><ShieldCheck size={22} className="text-[var(--k-accent)] shrink-0 mt-1" />{t}</li>
              ))}
            </ul>
            <label className="w-full max-w-2xl flex items-start gap-3 text-lg">
              <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-1 w-6 h-6 accent-[var(--k-accent)] shrink-0" />
              <span>Doy mi permiso expreso para que se traten mi foto y mis datos de salud con este fin. <Link href="/piel/privacidad" target="_blank" className="text-[var(--k-accent)] underline underline-offset-4">Política de privacidad</Link></span>
            </label>
            <button onClick={() => setPaso('edad')} disabled={!acepta} className="boton"><Check size={20} /> Empezar</button>
          </Bloque>
        )}
        {paso === 'edad' && (
          <PreguntaTest key="edad" q={PREGUNTA_EDAD} r={resp} n={0} total={1} pasoTexto="Antes de la foto"
            onResp={(v) => { setResp({ edad_tramo: v as string }); setPaso(v === '-14' ? 'menor' : 'camara') }} onAtras={() => setPaso('aviso')} />
        )}
        {paso === 'notas' && analisis && <Notas ui={analisis.foto.ui ?? {}} foto={fotoVista} onSeguir={() => { setI(0); setPaso('preguntas') }} />}
        {paso === 'preguntas' && (
          <PreguntaTest key={q.id} q={q} r={resp} n={i} total={lista.length} onResp={responder}
            onAtras={() => { if (i === 0) return setPaso('notas'); setI(i - 1) }} />
        )}
        {paso === 'calculando' && <Bloque><p className="texto">Eligiendo tus ingredientes y tu rutina entre más de 3.500 productos…</p></Bloque>}
        {error && paso === 'preguntas' && <p role="alert" className="fixed bottom-4 left-4 right-4 text-center text-[var(--k-warn)]">{error}</p>}
        {paso === 'menor' && (
          <Bloque>
            <h2 className="titulo">Con menos de 14 años, mejor en persona</h2>
            <p className="texto max-w-xl">Pide consejo en una farmacia o a tu dermatólogo, junto a un adulto. Escríbenos y te devolvemos lo que pagaste.</p>
            <Link href="/piel" className="boton">Volver al inicio</Link>
          </Bloque>
        )}
        {paso === 'camara' && (
          <div className="w-full grid">
            <div className="max-w-6xl w-full mx-auto px-4 md:px-10 pt-4">
              <button onClick={() => setPaso('edad')} className="inline-flex items-center gap-2 h-11 px-3 rounded-xl text-[var(--k-muted)]"><ArrowLeft size={18} /> Atrás</button>
            </div>
            <Camara error={error} onFoto={(b64, url) => { setFoto(url); analizar(b64) }} />
          </div>
        )}
        {paso === 'analizando' && <Analizando foto={foto} />}
        {paso === 'resultado' && res && (
          <Informe res={res} foto={fotoVista} farmacia="Hugo’s Skin Read" emailActivo={false} online={{ sesion }}
            simulacion={res.prueba ? { antes: '/ejemplos/antes.jpg', despues: '/ejemplos/despues.jpg' } : undefined}
            onFin={() => router.push('/piel')} />
        )}
      </main>
    </div>
  )
}

const PREGUNTA_EDAD: PreguntaCuestionario = { id: 'edad_tramo', bloque: 'Tú', t: 'Para empezar: ¿qué edad tienes?', nota: 'Algunos ingredientes dependen de la edad. Después te haces la foto.', ops: OPCIONES_EDAD }
const BANDA = (v: number) => (v >= 75 ? 'Bien' : v >= 50 ? 'Leve' : v >= 30 ? 'Moderado' : 'Marcado')

/** Resultado de la foto: las 11 notas, de la más baja a la más alta, antes de elegir qué tratar primero */
function Notas({ ui, foto, onSeguir }: { ui: Record<string, number>; foto: string | null; onSeguir: () => void }) {
  const filas = ordenFoto(ui)
  return (
    <Bloque>
      <div className="w-full max-w-2xl grid gap-1">
        <p className="m-0 text-sm text-[var(--k-muted)]">Tu foto, analizada</p>
        <h2 className="titulo m-0">Así está tu piel hoy</h2>
      </div>
      <div className="w-full max-w-2xl grid grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)] gap-4 items-start">
        {foto ? <img src={foto} alt="Tu foto" className="w-full aspect-[3/4] object-cover rounded-[var(--radius-card)]" /> : <span />}
        <ul className="grid gap-2 list-none p-0 m-0">
          {filas.map(([a, v]) => (
            <li key={a} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 items-center">
              <span className="text-sm">{NOMBRE_ASPECTO[a]}</span>
              <span className="text-sm whitespace-nowrap"><b className="num">{Math.round(v)}</b> <span className="text-[var(--k-muted)] text-xs">{BANDA(v)}</span></span>
              <span className="col-span-2 h-1.5 rounded-full bg-[var(--k-line)] overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${v}%`, background: v < 50 ? 'var(--k-warn)' : v < 75 ? 'var(--k-accent-mid)' : 'var(--k-accent)' }} /></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="texto max-w-2xl m-0">Cada nota va de 0 a 100: cuanto más alta, mejor se ve. Ahora elige qué quieres tratar primero, y afinamos con unas preguntas lo que la foto no puede ver.</p>
      <button onClick={onSeguir} className="boton">Elegir qué tratar primero <ArrowRight size={20} /></button>
    </Bloque>
  )
}
