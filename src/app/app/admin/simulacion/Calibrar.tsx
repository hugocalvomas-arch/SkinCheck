'use client'
/* eslint-disable @next/next/no-img-element */
import { useState, useTransition } from 'react'
import { calibrar } from './actions'

type Res = { fuerza: number; url?: string; error?: string }

// Foto de prueba: un JPEG de hasta 1280 px de alto, como el que manda el iPad
async function preparar(file: File): Promise<string> {
  const img = await createImageBitmap(file)
  const escala = Math.min(1, 1280 / img.height)
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * escala); c.height = Math.round(img.height * escala)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.9)
}

export function Calibrar({ aspectos }: { aspectos: [string, string][] }) {
  const [foto, setFoto] = useState<string | null>(null)
  const [elegidos, setElegidos] = useState<string[]>(['manchas', 'arrugas', 'rojez'])
  const [fuerzas, setFuerzas] = useState('0.2, 0.35, 0.5')
  const [res, setRes] = useState<Res[]>([])
  const [error, setError] = useState('')
  const [pend, start] = useTransition()
  const lista = fuerzas.split(/[,;\s]+/).map(Number).filter((x) => x > 0 && x <= 1).slice(0, 4)

  return (
    <div className="space-y-5">
      <div className="bg-papel rounded-[var(--radius-card)] border border-linea p-5 space-y-4 text-sm">
        <label className="block">Foto de la cara (de frente, buena luz)
          <input type="file" accept="image/*" className="block mt-1" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setFoto(await preparar(f)); setRes([]) } }} />
        </label>
        <fieldset className="flex flex-wrap gap-3">
          {aspectos.map(([a, n]) => (
            <label key={a} className="flex items-center gap-1.5">
              <input type="checkbox" checked={elegidos.includes(a)} onChange={(e) => setElegidos((l) => e.target.checked ? [...l, a] : l.filter((x) => x !== a))} />{n}
            </label>
          ))}
        </fieldset>
        <label className="block">Fuerzas (de 0 a 1, hasta 4)
          <input value={fuerzas} onChange={(e) => setFuerzas(e.target.value)} className="block mt-1 border border-linea rounded px-2 py-1 w-60" />
        </label>
        <button className="btn" disabled={!foto || !elegidos.length || !lista.length || pend}
          onClick={() => start(async () => {
            setError('')
            const r = await calibrar(foto!.split(',')[1], elegidos, lista)
            if ('error' in r) setError(r.error ?? 'Error'); else setRes(r)
          })}>
          {pend ? 'Generando…' : `Generar (${lista.length * 4} unidades)`}
        </button>
        {error && <p className="text-red-700">{error}</p>}
      </div>
      {foto && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <figure><img src={foto} alt="Antes" className="w-full rounded-lg" /><figcaption className="text-sm mt-1">Antes</figcaption></figure>
          {res.map((x) => (
            <figure key={x.fuerza}>
              {x.url ? <img src={x.url} alt={`Fuerza ${x.fuerza}`} className="w-full rounded-lg" /> : <p className="text-sm text-red-700">{x.error}</p>}
              <figcaption className="text-sm mt-1">Fuerza {x.fuerza}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
