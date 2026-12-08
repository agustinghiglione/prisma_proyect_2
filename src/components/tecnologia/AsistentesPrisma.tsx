import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BriefcaseBusiness, Check, MessageCircle, RotateCcw, Zap, type LucideIcon } from 'lucide-react';

/**
 * Los cuatro asistentes que armamos, contados por la tarea que le sacan de
 * encima al dueño (modelos del doc "Prisma AI Agency"). A la izquierda se
 * elige el asistente; a la derecha, un chat de ejemplo muestra cómo trabaja.
 * Los chats son ejemplos ilustrativos: no son conversaciones de clientes.
 */
interface Mensaje {
  de: 'cliente' | 'asistente' | 'aviso';
  texto: string;
}

interface Asistente {
  icono: LucideIcon;
  nombre: string;
  tarea: string;
  texto: string;
  ideal: string;
  contacto: string;
  chat: Mensaje[];
}

const ASISTENTES: Asistente[] = [
  {
    icono: MessageCircle,
    nombre: 'Atiende tus consultas',
    tarea: 'Responde WhatsApp e Instagram a toda hora',
    texto: 'Contesta las preguntas de siempre, toma los datos y agenda turnos. Lo que necesita una persona te llega a vos con el resumen.',
    ideal: 'Consultorios, peluquerías, gimnasios, talleres',
    contacto: 'Cliente nuevo',
    chat: [
      { de: 'cliente', texto: 'Hola, ¿tienen turno para el sábado?' },
      { de: 'asistente', texto: '¡Hola! Sí, el sábado tengo 10:30 y 12:00. ¿Cuál te queda mejor?' },
      { de: 'cliente', texto: '10:30, porfa' },
      { de: 'asistente', texto: 'Listo, quedó agendado. Te mando un recordatorio el viernes.' },
      { de: 'aviso', texto: 'Turno nuevo en tu agenda · sábado 10:30' },
    ],
  },
  {
    icono: Zap,
    nombre: 'Responde al instante a cada interesado',
    tarea: 'Le escribe en menos de un minuto a quien deja sus datos',
    texto: 'Cuando alguien completa un formulario o un anuncio, le escribe enseguida, le hace dos o tres preguntas y le agenda una reunión con tu equipo.',
    ideal: 'Inmobiliarias, institutos, negocios que hacen publicidad',
    contacto: 'Interesado del anuncio',
    chat: [
      { de: 'aviso', texto: 'Nuevo interesado desde tu anuncio · hace 40 segundos' },
      { de: 'asistente', texto: 'Hola Martín, vi que consultaste por el departamento de 2 ambientes. ¿Lo buscás para vivir o para invertir?' },
      { de: 'cliente', texto: 'Para vivir, me mudo en marzo' },
      { de: 'asistente', texto: 'Perfecto. ¿Te sirve verlo el jueves a las 18?' },
      { de: 'aviso', texto: 'Visita agendada · el vendedor ya tiene el resumen' },
    ],
  },
  {
    icono: RotateCcw,
    nombre: 'Recupera clientes que ya tenías',
    tarea: 'Vuelve a contactar a quien consultó y no compró',
    texto: 'Recorre tu lista de contactos, les escribe con un motivo concreto y agenda a los que responden. Respeta a quien pide no recibir más mensajes.',
    ideal: 'Negocios con muchos contactos guardados y sin tiempo para seguirlos',
    contacto: 'Cliente de hace 8 meses',
    chat: [
      { de: 'asistente', texto: 'Hola Laura, hace unos meses nos consultaste por un tratamiento. Abrimos turnos para diciembre, ¿querés que te reserve uno?' },
      { de: 'cliente', texto: '¡Sí! Me había olvidado. ¿Hay algo a la tarde?' },
      { de: 'asistente', texto: 'Tengo martes 16 a las 17. ¿Te lo dejo?' },
      { de: 'aviso', texto: 'Cliente recuperado · turno martes 16, 17:00' },
    ],
  },
  {
    icono: BriefcaseBusiness,
    nombre: 'Ayuda a tu equipo por dentro',
    tarea: 'Arma presupuestos y responde dudas internas',
    texto: 'Conoce tus precios y procedimientos. Tu equipo le pregunta y responde al momento, arma presupuestos para revisar y te resume el día.',
    ideal: 'Empresas con equipo y procesos que hoy viven en la cabeza de una persona',
    contacto: 'Tu equipo',
    chat: [
      { de: 'cliente', texto: 'Necesito presupuesto: 3 ventanas de 1,20 × 1,50 en aluminio blanco' },
      { de: 'asistente', texto: 'Armado con la lista de precios vigente. Total con colocación: lo tenés en el PDF para revisar.' },
      { de: 'cliente', texto: '¿Cómo hago una nota de crédito?' },
      { de: 'asistente', texto: 'Paso a paso según el procedimiento de la empresa: 1) entrá a Facturación…' },
    ],
  },
];

const PASOS = [
  { titulo: 'Elegimos la tarea', texto: 'En una charla vemos qué te saca más tiempo y por dónde conviene empezar.' },
  { titulo: 'Lo armamos con tu información', texto: 'Precios, horarios, servicios y tu forma de hablar. Lo probamos con vos antes de activarlo.' },
  { titulo: 'Lo dejamos funcionando', texto: 'Conectado a tu WhatsApp, Instagram, agenda o planillas, y lo ajustamos cuando cambia algo.' },
];

function Chat({ asistente }: { asistente: Asistente }) {
  const reducir = useReducedMotion();
  const [visibles, setVisibles] = useState(reducir ? asistente.chat.length : 0);

  useEffect(() => {
    if (reducir) {
      setVisibles(asistente.chat.length);
      return;
    }
    setVisibles(0);
    let n = 0;
    const t = window.setInterval(() => {
      n += 1;
      setVisibles(n);
      if (n >= asistente.chat.length) window.clearInterval(t);
    }, 900);
    return () => window.clearInterval(t);
  }, [asistente, reducir]);

  return (
    <div className="mx-auto w-full max-w-sm rounded-[2rem] border border-white/15 bg-[#0f2233] p-3 shadow-2xl">
      <div className="flex items-center gap-3 rounded-t-[1.5rem] bg-white/5 px-4 py-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold font-heading text-sm font-bold text-primary-dark">
          TN
        </span>
        <span className="min-w-0">
          <span className="block font-heading text-sm font-semibold text-white">Tu negocio</span>
          <span className="block text-[11px] text-white/55">Asistente activo · {asistente.contacto}</span>
        </span>
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/60">
          Ejemplo
        </span>
      </div>
      <div className="flex h-[22rem] flex-col gap-2.5 overflow-hidden px-3 py-4" aria-live="polite">
        <AnimatePresence initial={false}>
          {asistente.chat.slice(0, visibles).map((m, i) => (
            <motion.div
              key={`${asistente.nombre}-${i}`}
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={
                m.de === 'aviso'
                  ? 'mx-auto flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-[11px] font-semibold text-gold'
                  : m.de === 'cliente'
                    ? 'max-w-[82%] self-start rounded-2xl rounded-bl-md bg-white/10 px-3.5 py-2 text-sm leading-snug text-white'
                    : 'max-w-[82%] self-end rounded-2xl rounded-br-md bg-[#d9f2e6] px-3.5 py-2 text-sm leading-snug text-[#10261c]'
              }
            >
              {m.de === 'aviso' && <Check size={12} strokeWidth={3} />}
              {m.texto}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function AsistentesPrisma({ onConsultar }: { onConsultar: () => void }) {
  const [activo, setActivo] = useState(0);
  const asistente = ASISTENTES[activo];

  return (
    <div>
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="grid gap-3" role="tablist" aria-label="Asistentes">
          {ASISTENTES.map((a, i) => {
            const Icono = a.icono;
            const sel = i === activo;
            return (
              <button
                key={a.nombre}
                type="button"
                role="tab"
                aria-selected={sel}
                onClick={() => setActivo(i)}
                className={`group rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${
                  sel ? 'border-gold bg-white/10 shadow-[0_0_0_4px_rgba(228,177,94,0.12)]' : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                }`}
              >
                <span className="flex items-start gap-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      sel ? 'bg-gold text-primary-dark' : 'bg-white/10 text-gold'
                    }`}
                  >
                    <Icono size={19} strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-base font-bold text-white sm:text-lg">{a.nombre}</span>
                    <span className="mt-0.5 block text-sm text-white/65">{a.tarea}</span>
                    <AnimatePresence initial={false}>
                      {sel && (
                        <motion.span
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="block overflow-hidden"
                        >
                          <span className="mt-3 block text-sm leading-relaxed text-white/85">{a.texto}</span>
                          <span className="mt-2 block text-xs text-gold/90">Ideal para: {a.ideal}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <Chat asistente={asistente} />
      </div>

      <div className="mt-12 border-t border-white/10 pt-10">
        <p className="text-center font-heading text-lg font-bold text-white">Cómo lo armamos</p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/15 font-heading text-sm font-bold text-gold">
                {i + 1}
              </span>
              <span className="mt-3 block font-heading font-semibold text-white">{p.titulo}</span>
              <span className="mt-1 block text-sm leading-relaxed text-white/70">{p.texto}</span>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-white/60">
          Siempre decidís vos cuándo interviene una persona: si el asistente no está seguro, te consulta antes de responder.
        </p>
        <div className="mt-8 flex justify-center">
          <button
            onClick={onConsultar}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-primary-dark transition-transform hover:-translate-y-0.5"
          >
            Contanos qué tarea querés sacarte de encima <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
