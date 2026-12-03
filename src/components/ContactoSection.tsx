import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarCheck, Check, FileText, Gauge, MessagesSquare, Video } from 'lucide-react';
import AgendarModal from './AgendarModal';
import { MODULOS } from '../data/modulos';

interface ContactoSectionProps {
  onStartDiagnostic: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

const PASOS = [
  {
    icono: Gauge,
    titulo: 'Diagnóstico Prisma®',
    detalle: 'Gratis · 1 minuto',
    texto: 'Cinco preguntas y recibís por mail una primera lectura de tu negocio.',
  },
  {
    icono: MessagesSquare,
    titulo: 'Primera conversación',
    detalle: 'Sin costo · virtual',
    texto: 'Nos contás tu situación y vemos juntos por dónde conviene empezar.',
  },
  {
    icono: FileText,
    titulo: 'Propuesta por escrito',
    detalle: 'Alcance y precio',
    texto: 'Te pasamos qué hacemos, en qué orden y cuánto cuesta. Sin letra chica.',
  },
];

const HORARIOS = [
  { value: 'manana', label: 'Mañana' },
  { value: 'mediodia', label: 'Mediodía' },
  { value: 'tarde', label: 'Tarde' },
  { value: 'cualquiera', label: 'Cualquiera' },
];

const TRANQUILIDAD = ['Sin compromiso', 'Virtual, desde donde estés', 'Te confirmamos por mail'];

/** Titular que aparece palabra por palabra al entrar en pantalla (adaptado de 21st.dev · CTA Section). */
function TitularRevelado({ texto, className }: { texto: string; className?: string }) {
  const reducir = useReducedMotion();
  const palabras = texto.split(' ');
  return (
    <h2 className={className} aria-label={texto}>
      {palabras.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block whitespace-pre"
          initial={reducir ? { opacity: 0 } : { opacity: 0, y: '30%', filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.05 + i * 0.05 }}
        >
          {p + (i < palabras.length - 1 ? ' ' : '')}
        </motion.span>
      ))}
    </h2>
  );
}

/**
 * "Cómo empezar": el cierre de la página y el lugar donde el cliente nos contacta.
 * Una tarjeta océano con un haz de luz con los colores del prisma que recorre el
 * borde (adaptado de 21st.dev · CTA Section), los tres pasos del camino y una
 * tarjeta de agenda: elegir el momento del día abre el formulario ya completado.
 */
export default function ContactoSection({ onStartDiagnostic }: ContactoSectionProps) {
  const [agendar, setAgendar] = useState<{ horario: string } | null>(null);
  const reducir = useReducedMotion();
  const colores = MODULOS.map((m) => m.color);
  const haz = `conic-gradient(from 0deg, transparent 0deg, transparent 220deg, ${colores
    .map((c, i) => `${c} ${232 + i * 18}deg`)
    .join(', ')}, transparent 360deg)`;

  const entrar = (delay: number) => ({
    initial: reducir ? { opacity: 0 } : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.6, ease: EASE, delay },
  });

  return (
    <section id="contacto" className="relative bg-sand px-4 pt-10 pb-20 sm:px-6 lg:px-10">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-primary-dark/40 p-px shadow-[0_30px_80px_rgba(34,60,84,0.25)]">
        {/* Haz de luz que gira detrás de la tarjeta: solo se ve una franja sobre el borde */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[max(220%,60rem)]"
          style={{ x: '-50%', y: '-50%', background: haz }}
          animate={reducir ? undefined : { rotate: 360 }}
          transition={{ duration: 10, ease: 'linear', repeat: Infinity }}
        />

        <div className="relative overflow-hidden rounded-[27px] bg-primary-dark">
          {/* Cuadrícula y luz suave de fondo */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_30%_20%,black,transparent)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-primary/50 blur-3xl"
          />
          <div aria-hidden className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

          <div className="relative grid gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1.25fr_0.9fr] lg:gap-14 lg:px-14 lg:py-16">
            {/* Texto y pasos */}
            <div>
              <motion.p {...entrar(0)} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                <span className="flex h-2.5 w-10 overflow-hidden rounded-full">
                  {colores.map((c) => (
                    <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </span>
                Cómo empezar
              </motion.p>
              <TitularRevelado
                texto="Tu primer paso es una conversación. Y no tiene costo."
                className="mt-4 font-heading text-3xl leading-[1.12] font-bold tracking-tight text-white sm:text-[2.6rem]"
              />
              <motion.p {...entrar(0.45)} className="mt-5 max-w-xl leading-relaxed text-white/75">
                Contanos qué necesita tu negocio. Vemos juntos por dónde empezar y después te pasamos
                una propuesta por escrito, pensada para vos.
              </motion.p>

              {/* Camino en tres pasos */}
              <ol className="relative mt-10 grid gap-6 sm:grid-cols-3 sm:gap-4">
                <motion.span
                  aria-hidden
                  className="absolute top-5 right-[16%] left-[16%] hidden h-px origin-left bg-gradient-to-r from-gold/70 via-white/30 to-white/10 sm:block"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.6 }}
                />
                {PASOS.map((p, i) => (
                  <motion.li key={p.titulo} {...entrar(0.55 + i * 0.12)} className="relative flex gap-4 sm:flex-col sm:gap-3">
                    <span
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                        i === 0 ? 'border-gold bg-gold text-primary-dark' : 'border-white/25 bg-primary-dark text-white'
                      }`}
                    >
                      <p.icono size={18} />
                    </span>
                    <span>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-gold/90">
                        Paso {i + 1} · {p.detalle}
                      </span>
                      <span className="mt-1 block font-heading font-semibold text-white">{p.titulo}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-white/65">{p.texto}</span>
                    </span>
                  </motion.li>
                ))}
              </ol>

              <motion.div {...entrar(0.9)} className="mt-10 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setAgendar({ horario: '' })}
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-primary-dark shadow-[0_10px_30px_rgba(228,177,94,0.35)] transition-transform hover:-translate-y-0.5"
                >
                  Agendar la primera conversación <ArrowRight size={16} />
                </button>
                <button
                  onClick={onStartDiagnostic}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <Gauge size={16} /> Hacer el diagnóstico gratis
                </button>
              </motion.div>

              <motion.ul {...entrar(1)} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
                {TRANQUILIDAD.map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-green/25 text-green">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Tarjeta de agenda */}
            <motion.div
              initial={reducir ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
              className="relative self-center"
            >
              <div aria-hidden className="absolute inset-x-6 -bottom-4 h-full rounded-3xl bg-white/10" />
              <div className="relative rounded-3xl bg-background p-6 shadow-[0_24px_60px_rgba(0,0,0,0.3)] sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1 text-xs font-semibold text-primary">
                    <Video size={14} /> Videollamada
                  </span>
                  <span className="text-xs font-semibold text-green">Sin costo</span>
                </div>
                <p className="mt-5 font-heading text-xl font-bold text-ink">Primera conversación</p>
                <p className="mt-1 text-sm text-ink-soft">Con el equipo de Consultora Prisma.</p>

                <div className="mt-6 rounded-2xl border border-border bg-white p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <CalendarCheck size={16} className="text-primary" /> ¿Qué momento del día te queda mejor?
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {HORARIOS.map((h) => (
                      <button
                        key={h.value}
                        onClick={() => setAgendar({ horario: h.value })}
                        className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-white"
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                    Elegís el momento, completás tus datos y te escribimos con los horarios disponibles.
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-border pt-5">
                  <span className="flex -space-x-1.5">
                    {colores.slice(0, 4).map((c) => (
                      <span key={c} className="h-6 w-6 rounded-full border-2 border-background" style={{ backgroundColor: c }} />
                    ))}
                  </span>
                  <p className="text-xs leading-snug text-ink-soft">
                    Un solo equipo para todo tu negocio: contabilidad, tecnología y más.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {agendar && <AgendarModal horarioInicial={agendar.horario} onClose={() => setAgendar(null)} />}
    </section>
  );
}
