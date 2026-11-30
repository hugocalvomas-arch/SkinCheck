import { redirect } from 'next/navigation'
import { usuarioActual } from '@/lib/auth'
import { ASPECTOS_SIMULABLES, NOMBRE_ASPECTO } from '@/server/analisisPiel'
import { Calibrar } from './Calibrar'

export default async function Simulacion() {
  const { esAdmin } = await usuarioActual()
  if (!esAdmin) redirect('/app')
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Calibrar el antes y después</h1>
        <p className="text-gris mt-1">La misma foto a varias fuerzas, una al lado de otra. Cada fuerza gasta 4 unidades de Perfect Corp.</p>
      </div>
      <Calibrar aspectos={ASPECTOS_SIMULABLES.map((a) => [a, NOMBRE_ASPECTO[a] ?? a])} />
    </div>
  )
}
