import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { MessageSquareText, Split, UserCheck, FileText, Handshake } from 'lucide-react';

// Cinco pasos (referente: Paro). El cliente habla siempre con Prisma; el
// especialista de cada área es parte del mismo equipo.
const PASOS = [
  {
    icon: MessageSquareText,
    titulo: 'Te escuchamos',
    etapa: 'Observar',
    texto: 'Nos contás qué te preocupa, con el formulario o con el Diagnóstico Prisma® gratuito.',
  },
  {
    icon: Split,
    titulo: 'Desglosamos el problema',
    etapa: 'Interpretar',
    texto: 'Lo separamos en partes y vemos qué áreas de tu negocio toca.',
  },
  {
    icon: UserCheck,
    titulo: 'Cada área, su especialista',
    etapa: 'Diseñar',
    texto: 'Cada parte la resuelve el especialista del área que corresponde, dentro del equipo Prisma.',
  },
  {
    icon: FileText,
    titulo: 'Una sola propuesta',
    etapa: 'Diseñar',
    texto: 'Primera conversación sin costo. Te pasamos una propuesta clara, con alcance y precio.',
  },
  {
    icon: Handshake,
    titulo: 'Te acompañamos',
    etapa: 'Acompañar',
    texto: 'La llevamos adelante con vos y revisamos juntos los resultados.',
  },
];

/** Un paso de la línea de tiempo: el nodo se enciende cuando la línea dorada llega. */
function Paso({ paso, i, total, progreso }: { paso: (typeof PASOS)[number]; i: number; total: number; progreso: MotionValue<number> }) {
  const umbral = (i + 0.35) / total;
  const encendido = useTransform(progreso, [umbral - 0.06, umbral], [0, 1]);
  const fondo = useTransform(encendido, (v) => `rgba(228,177,94,${0.12 + v * 0.88})`);
  const icono = useTransform(encendido, (v) => (v > 0.5 ? '#16283a' : '#e4b15e'));
  const Icon = paso.icon;
  return (
    <li className="relative pb-10 pl-16 last:pb-0 sm:pl-20">
      <motion.span
        style={{ backgroundColor: fondo, color: icono }}
        className="absolute top-0 left-0 flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 shadow-[0_0_0_6px_rgba(22,40,58,0.9)] sm:left-1"
      >
        <Icon size={19} strokeWidth={1.9} />
      </motion.span>
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-heading text-sm font-extrabold text-gold">Paso {i + 1}</span>
          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">{paso.etapa}</span>
        </div>
        <p className="mt-2 font-heading text-xl font-semibold text-white">{paso.titulo}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-white/75">{paso.texto}</p>
      </motion.div>
    </li>
  );
}

export default function ComoTrabajamosSection() {
  const linea = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: linea, offset: ['start 75%', 'end 55%'] });
  const progreso = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  return (
    <section id="como-trabajamos" className="relative overflow-clip bg-gradient-to-b from-primary-dark to-primary px-6 py-20 lg:px-10 lg:py-28">
      <div className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Cómo trabajamos</p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
            Un solo equipo, de punta a punta.
          </h2>
          <p className="mt-4 max-w-md text-white/80">
            Cada paso se apoya en el Método Prisma®: primero entendemos tu negocio, después
            proponemos.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {['Observar', 'Interpretar', 'Diseñar', 'Acompañar'].map((etapa, i) => (
              <span key={etapa} className="flex items-center gap-2 text-sm text-white/85">
                <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 font-semibold text-gold">{etapa}</span>
                {i < 3 && <span className="text-white/40">→</span>}
              </span>
            ))}
          </div>
          <button
            onClick={() => document.querySelector('#arma-tu-prisma')?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-10 rounded-full bg-background px-7 py-3.5 text-sm font-semibold text-primary shadow-soft transition-transform hover:-translate-y-0.5"
          >
            Armá tu Prisma
          </button>
        </div>

        <ol ref={linea} className="relative">
          {/* Riel y línea dorada que se dibuja con el scroll */}
          <span aria-hidden className="absolute top-2 bottom-2 left-[21px] w-px bg-white/15 sm:left-[25px]" />
          <motion.span
            aria-hidden
            style={{ scaleY: progreso }}
            className="absolute top-2 bottom-2 left-[20px] w-[3px] origin-top rounded-full bg-gradient-to-b from-gold via-gold to-[#f2d49a] shadow-[0_0_12px_rgba(228,177,94,0.6)] sm:left-[24px]"
          />
          {PASOS.map((paso, i) => (
            <Paso key={paso.titulo} paso={paso} i={i} total={PASOS.length} progreso={progreso} />
          ))}
        </ol>
      </div>
    </section>
  );
}
