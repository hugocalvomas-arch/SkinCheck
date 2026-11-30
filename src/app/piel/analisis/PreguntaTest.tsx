'use client'
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from '@phosphor-icons/react'
import { Bloque } from '@/app/kiosko/[id]/Kiosko'
import type { Pregunta, Respuestas } from '@/lib/cuestionario'
import { BLOQUES_ONLINE, opcionesOnline } from '@/lib/testOnline'

/** Una pregunta del test online: de una opción (avanza al tocar) o de varias (con «Seguir»), con subtítulo en las opciones que lo traen. */
export function PreguntaTest({ q, r, n, total, onResp, onAtras, pasoTexto }: { q: Pregunta; r: Respuestas; n: number; total: number; onResp: (v: string | string[]) => void; onAtras: () => void; pasoTexto?: string }) {
  const ops = opcionesOnline(q, r)
  const [sel, setSel] = useState<string[]>(Array.isArray(r[q.id]) ? r[q.id] : [])
  const bloque = BLOQUES_ONLINE.indexOf(q.bloque)
  const pulsa = (v: string) => {
    if (!q.multi) return onResp(v)
    // «Nada» excluye el resto, y elegir otra cosa quita «Nada»
    // Con tope (prioridades: dos como mucho), la más antigua deja sitio a la nueva
    const max = (q as any).max as number | undefined
    setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : v === 'nada' ? ['nada'] : [...s.filter((x) => x !== 'nada'), v].slice(max ? -max : 0)))
  }
  return (
    <Bloque>
      <div className="w-full max-w-2xl grid gap-2">
        <div className="flex items-center justify-between text-sm text-[var(--k-muted)]">
          <span>{pasoTexto ?? <>{q.bloque} <span className="opacity-60">· parte {Math.max(bloque, 0) + 1} de {BLOQUES_ONLINE.length}</span></>}</span>
          {!pasoTexto && <span className="num">{n + 1} / {total}</span>}
        </div>
        <span className="h-1 rounded-full bg-[var(--k-line)] overflow-hidden"><span className="block h-full bg-[var(--k-accent)] transition-[width] duration-200" style={{ width: `${((n + 1) / total) * 100}%` }} /></span>
      </div>
      <h2 className="titulo max-w-2xl">{q.t}</h2>
      {q.nota && <p className="texto max-w-2xl">{q.nota}</p>}
      {q.multi && <p className="text-sm text-[var(--k-muted)] -mt-2">{(q as any).max ? `Elige ${(q as any).max === 2 ? 'una o dos' : `hasta ${(q as any).max}`}.` : 'Puedes marcar varias.'}</p>}
      <div className={`w-full max-w-2xl grid gap-3 ${ops.length > 4 && ops.every((o) => String(o[1]).length < 28 && !o[2]) ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {ops.map((o: any[]) => {
          const v = String(o[0])
          const activa = q.multi ? sel.includes(v) : r[q.id] === v
          return (
            <button key={v} onClick={() => pulsa(v)} aria-pressed={activa} className={`opcion flex items-start gap-3 ${activa ? 'opcion-sel' : ''}`}>
              {q.multi && <span className={`mt-1 w-5 h-5 shrink-0 rounded-md border grid place-items-center ${activa ? 'bg-[var(--k-accent)] border-[var(--k-accent)] text-sobre-marca' : 'border-[var(--k-line)]'}`}>{activa && <Check size={14} weight="bold" />}</span>}
              <span className="grid gap-0.5">
                <span>{o[1]}</span>
                {o[2] && <span className="text-sm font-normal text-[var(--k-muted)]">{o[2]}</span>}
              </span>
            </button>
          )
        })}
      </div>
      <div className="w-full max-w-2xl flex items-center gap-3">
        <button onClick={onAtras} className="inline-flex items-center gap-2 h-11 px-3 rounded-xl text-[var(--k-muted)] hover:bg-[var(--k-soft)]"><ArrowLeft size={18} /> Atrás</button>
        {q.multi && <button onClick={() => onResp(sel)} disabled={!sel.length} className="boton ml-auto">Seguir <ArrowRight size={20} /></button>}
      </div>
    </Bloque>
  )
}
