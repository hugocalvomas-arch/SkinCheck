'use client'
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, ShieldCheck, WarningCircle } from '@phosphor-icons/react'
import { Logo } from '@/components/Logo'
import { Analizando, Bloque, Camara, Estilos } from '@/app/kiosko/[id]/Kiosko'
import { Informe } from '@/app/kiosko/[id]/Resultados'
import type { Respuestas } from '@/lib/cuestionario'
import { conEdad, visiblesOnline } from '@/lib/testOnline'
import { PreguntaTest } from './PreguntaTest'
import { AVISO_ONLINE } from '@/lib/privacidad'
import { analizarOnline, estadoPago } from '../acciones'

// Recorrido de la web para consumidora, en su móvil: permiso → preguntas → foto → análisis → informe.
// Misma cámara que el iPad; preguntas y motor propios de la web para consumidora (motorOnline).
type Paso = 'comprobando' | 'sin_pago' | 'agotado' | 'aviso' | 'preguntas' | 'menor' | 'camara' | 'analizando' | 'resultado'

export function Recorrido({ sesion }: { sesion: string }) {
  const [paso, setPaso] = useState<Paso>('comprobando')
  const [i, setI] = useState(0)
  const [resp, setResp] = useState<Respuestas>({})
  const [acepta, setAcepta] = useState(false)
  const [foto, setFoto] = useState<string | null>(null)
  const [res, setRes] = useState<any>(null)
  const [error, setError] = useState('')
  const [, start] = useTransition()
  const router = useRouter()

  useEffect(() => {
    estadoPago(sesion).then((e) => setPaso(!e.pagado ? 'sin_pago' : e.quedan <= 0 ? 'agotado' : 'aviso'))
  }, [sesion])

  // Al recargar o cerrar se perdería el informe (no se guarda): se avisa
  useEffect(() => {
    if (paso !== 'resultado' && paso !== 'analizando') return
    const aviso = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', aviso)
    return () => window.removeEventListener('beforeunload', aviso)
  }, [paso])

  // Las preguntas visibles dependen de lo ya contestado (p. ej. cómo son los granos solo si marcas granos)
  const lista = visiblesOnline(resp)
  const q = lista[Math.min(i, lista.length - 1)]

  function responder(v: string | string[]) {
    let r = { ...resp, [q.id]: v }
    if (q.id === 'edad_tramo') r = conEdad(r)
    // Respuestas de preguntas que ya no salen: fuera (al cambiar una respuesta anterior)
    const vis = new Set(visiblesOnline(r).map((x) => x.id))
    for (const k of Object.keys(r)) if (k !== 'edad' && !vis.has(k)) delete r[k]
    setResp(r)
    if (q.id === 'edad_tramo' && v === '-14') return setPaso('menor')
    const nueva = visiblesOnline(r), k = nueva.findIndex((x) => x.id === q.id) + 1
    if (k < nueva.length) return setI(k)
    setPaso('camara')
  }

  function analizar(b64: string) {
    setError('')
    setPaso('analizando')
    start(async () => {
      const r: any = await analizarOnline(sesion, resp, b64, acepta)
      if ('error' in r) {
        setError(r.quedan != null ? `${r.error} Te quedan ${r.quedan} ${r.quedan === 1 ? 'intento' : 'intentos'}.` : r.error)
        setPaso(r.quedan === 0 ? 'agotado' : 'camara')
        return
      }
      setRes(r)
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
            <button onClick={() => { setI(0); setPaso('preguntas') }} disabled={!acepta} className="boton"><Check size={20} /> Empezar</button>
          </Bloque>
        )}
        {paso === 'preguntas' && (
          <PreguntaTest key={q.id} q={q} r={resp} n={i} total={lista.length} onResp={responder}
            onAtras={() => { if (i === 0) return setPaso('aviso'); setI(i - 1) }} />
        )}
        {paso === 'menor' && (
          <Bloque>
            <h2 className="titulo">Con menos de 14 años, mejor en persona</h2>
            <p className="texto max-w-xl">Pide consejo en una farmacia o a tu dermatólogo, junto a un adulto. Escríbenos y te devolvemos los 5 €.</p>
            <Link href="/piel" className="boton">Volver al inicio</Link>
          </Bloque>
        )}
        {paso === 'camara' && (
          <div className="w-full grid">
            <div className="max-w-6xl w-full mx-auto px-4 md:px-10 pt-4">
              <button onClick={() => { setPaso('preguntas'); setI(lista.length - 1) }} className="inline-flex items-center gap-2 h-11 px-3 rounded-xl text-[var(--k-muted)]"><ArrowLeft size={18} /> Atrás</button>
            </div>
            <Camara error={error} onFoto={(b64, url) => { setFoto(url); analizar(b64) }} />
          </div>
        )}
        {paso === 'analizando' && <Analizando foto={foto} />}
        {paso === 'resultado' && res && (
          <Informe res={res} foto={res.prueba ? '/ejemplos/mapas/foto.webp' : foto} farmacia="SkinRead" emailActivo={false} online={{ sesion }}
            simulacion={res.prueba ? { antes: '/ejemplos/antes.jpg', despues: '/ejemplos/despues.jpg' } : undefined}
            onFin={() => router.push('/piel')} />
        )}
      </main>
    </div>
  )
}
