import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import { empezarPago } from './acciones'
import { precioHoy } from '@/server/pagoOnline'

/** Lleva al pago de Stripe. Es un formulario para que funcione aunque falle el JavaScript. */
export function BotonEmpezar({ grande = true, className = '' }: { grande?: boolean; className?: string }) {
  return (
    <form action={empezarPago} className={className}>
      <button type="submit" className={`btn ${grande ? 'btn-lg' : ''} inline-flex items-center gap-2 whitespace-nowrap`}>
        {grande ? <>Hacerme el análisis · {precioHoy().texto}</> : <>Empezar · {precioHoy().texto}</>} <ArrowRight size={18} weight="bold" />
      </button>
    </form>
  )
}
