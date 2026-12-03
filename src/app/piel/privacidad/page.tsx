import { PaginaLegal } from '@/components/web/PaginaLegal'
import { TITULAR } from '@/lib/titular'
import { INTENTOS_POR_PAGO } from '@/server/pagoOnline'

export const metadata = { title: 'Privacidad del análisis online · Hugo’s Skin Read' }

// RGPD arts. 13 y 9.2.a. Web para consumidora (30/11): aquí Hugo’s Skin Read es responsable. Pendiente de validar por el asesor legal.
export default function Privacidad() {
  return (
    <PaginaLegal titulo="Privacidad del análisis de piel online" actualizado="30 de noviembre de 2026">
      <p>Esta página explica qué hacemos con tus datos cuando te haces el análisis de piel en esta web.</p>
      <h2>Quién es el responsable</h2>
      <p>{TITULAR.nombre}, NIF {TITULAR.nif}, {TITULAR.domicilio}. Contacto: {TITULAR.email}.</p>
      <h2>Qué datos usamos y para qué</h2>
      <ul>
        <li>Tu foto de la cara, para medir el aspecto de tu piel.</li>
        <li>Tus respuestas: rango de edad, sexo, si estás embarazada o dando el pecho, si sigues un tratamiento médico para la piel, cómo reacciona tu piel, si usas retinol, si te has hecho un tratamiento en consulta y tu fototipo. Algunas son datos de salud.</li>
        <li>La única finalidad es preparar tu informe y tu rutina de cuidado facial.</li>
      </ul>
      <h2>Base legal</h2>
      <p>Tu consentimiento explícito (arts. 6.1.a y 9.2.a del RGPD), que das marcando la casilla antes de empezar. Puedes no darlo: en ese caso no podemos hacer el análisis.</p>
      <h2>Qué guardamos y cuánto tiempo</h2>
      <ul>
        <li>No guardamos tu foto, tus respuestas ni tus resultados. Se procesan en el momento y desaparecen al cerrar la página. Por eso te pedimos que descargues tu informe.</li>
        <li>Del pago solo guardamos la referencia de la operación y cuántos intentos de análisis has usado (hasta {INTENTOS_POR_PAGO}), para que un pago no sirva para varios análisis.</li>
      </ul>
      <h2>Proveedores</h2>
      <ul>
        <li>Perfect Corp (EE. UU.): analiza la foto y genera la simulación. Según su política, borra la foto en un plazo de 30 días.</li>
        <li>Stripe: gestiona el pago. Tus datos de tarjeta los trata Stripe; nosotros no los vemos.</li>
        <li>Vercel (servidor, Fráncfort) y Supabase (base de datos, Irlanda).</li>
        <li>Las transferencias fuera de la UE se hacen con cláusulas contractuales tipo o el Marco de Privacidad UE-EE. UU.</li>
      </ul>
      <h2>Decisiones automatizadas</h2>
      <p>El análisis lo hace un sistema de inteligencia artificial. Es cosmético y orientativo, no un diagnóstico médico, y no produce efectos jurídicos sobre ti.</p>
      <h2>Menores</h2>
      <p>No atendemos a menores de 14 años (art. 7 LOPDGDD).</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedir acceso, rectificación, supresión, oposición y limitación, y retirar tu consentimiento, escribiendo a {TITULAR.email}. Como no guardamos tus datos de salud, normalmente no habrá nada que borrar. Si crees que no se han respetado tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es">www.aepd.es</a>).</p>
    </PaginaLegal>
  )
}
