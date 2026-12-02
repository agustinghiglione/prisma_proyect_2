import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Gauge } from 'lucide-react';
import { AREAS, irAArea } from '../data/areas';
import { moduloPorSlug } from '../data/modulos';
import { Component, lazy, Suspense, type ReactNode } from 'react';

// three.js pesa: el prisma 3D se descarga aparte, después del resto del Hero.
const PrismaVisual3D = lazy(() => import('./prisma3d/PrismaVisual3D'));

/** Foto del prisma: solo si el navegador no puede dibujar el 3D (mientras carga no se muestra nada, para que no aparezca y desaparezca). */
const FOTO_PRISMA = (
  <img
    src="/img/foto_prisma.webp"
    alt=""
    fetchPriority="high"
    className="absolute inset-0 h-full w-full object-contain mix-blend-multiply [filter:brightness(1.12)_contrast(1.04)] [mask-image:radial-gradient(ellipse_55%_55%_at_50%_50%,black_45%,transparent_100%)]"
  />
);

function hayWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Si el 3D falla (GPU, memoria), queda la foto en lugar de romper el Hero. */
class ErrorDel3D extends Component<{ respaldo: ReactNode; children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() { return this.state.error ? this.props.respaldo : this.props.children; }
}

interface HeroProps {
  onStartDiagnostic: () => void;
  onConsultar: () => void;
}

const CHECKS = ['Diagnóstico gratis', 'Primera conversación sin costo'];

/** Un haz por área, con el color de su módulo (mismo orden que los chips). */
const HACES = AREAS.map((a) => ({ slug: a.slug, color: moduloPorSlug(a.slug)?.color ?? '#345b78' }));
const RAYOS_3D = AREAS.map((a, i) => ({ color: HACES[i].color, nombre: a.nombre }));

export default function Hero({ onStartDiagnostic, onConsultar }: HeroProps) {
  const reducirMovimiento = useReducedMotion();
  const [elegido, setElegido] = useState<string | null>(null); // hover / foco del visitante
  const [ciclo, setCiclo] = useState(0); // recorrido automático de los haces

  const [conWebGL] = useState(hayWebGL);
  // El recorrido automático arranca recién cuando el prisma 3D terminó su
  // entrada; antes, los chips quedan quietos para no adelantarse a la animación.
  const [introLista, setIntroLista] = useState(() => !conWebGL);
  useEffect(() => {
    if (introLista) return;
    const t = window.setTimeout(() => setIntroLista(true), 9000); // por si el 3D no llega a cargar
    return () => window.clearTimeout(t);
  }, [introLista]);

  // Mientras nadie interactúa, los haces se encienden de a uno.
  useEffect(() => {
    if (reducirMovimiento || elegido || !introLista) return;
    const t = window.setInterval(() => setCiclo((c) => (c + 1) % HACES.length), 2600);
    return () => window.clearInterval(t);
  }, [reducirMovimiento, elegido, introLista]);

  const activo = elegido ?? (reducirMovimiento || !introLista ? null : HACES[ciclo].slug);

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[linear-gradient(160deg,#f1f3f7_0%,#faf8f5_55%,#f4ecdf_100%)]"
    >
      {/* Decoración de fondo: grilla técnica muy tenue y dos halos de luz */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(to_right,rgb(52_91_120_/_7%)_1px,transparent_1px),linear-gradient(to_bottom,rgb(52_91_120_/_7%)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_70%_40%,black,transparent)]"
      />
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-gold/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-1/3 -right-40 h-[32rem] w-[32rem] rounded-full bg-primary/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-sand" />

      <div className="relative mx-auto grid min-h-[92vh] w-full max-w-7xl items-center gap-6 px-6 pt-28 pb-20 lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:px-10">
        {/* Texto */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-xl"
        >
          <p className="inline-flex items-center gap-2.5 rounded-full border border-primary/15 bg-white/70 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] sm:whitespace-nowrap text-primary shadow-soft backdrop-blur-sm sm:text-xs">
            <span className="flex gap-0.5" aria-hidden>
              {HACES.map((h) => (
                <span key={h.slug} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: h.color }} />
              ))}
            </span>
            Consultora Prisma · Consultoría integral para negocios
          </p>

          <h1 className="mt-6 pb-1 font-heading text-4xl font-extrabold leading-[1.15] tracking-tight text-primary-dark sm:text-5xl lg:text-[3.6rem]">
            <span className="relative inline-block text-primary">
              Un solo equipo
              <span aria-hidden className="absolute bottom-[-0.12em] left-0 flex h-[0.08em] min-h-1 w-full overflow-hidden rounded-full">
                {HACES.map((h) => (
                  <span key={h.slug} className="flex-1" style={{ backgroundColor: h.color }} />
                ))}
              </span>
            </span>{' '}
            para todo lo que tu negocio necesita.
          </h1>
          <p className="mt-5 text-lg text-ink-soft">Contanos qué necesitás: lo resolvemos juntos.</p>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            ¿Sobre qué es tu consulta?
          </p>
          <div className="mt-3 flex flex-wrap gap-2" onMouseLeave={() => setElegido(null)}>
            {AREAS.map((a) => {
              const color = moduloPorSlug(a.slug)?.color;
              const encendido = activo === a.slug;
              return (
                <button
                  key={a.slug}
                  onClick={() => irAArea(a.slug)}
                  onMouseEnter={() => setElegido(a.slug)}
                  onFocus={() => setElegido(a.slug)}
                  onBlur={() => setElegido(null)}
                  className="group flex items-center gap-2 rounded-full border bg-white/80 px-3.5 py-2 text-sm font-medium text-ink shadow-[0_1px_2px_rgb(34_60_84_/_6%)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5"
                  style={{
                    borderColor: encendido ? color : 'rgb(231 221 201)',
                    boxShadow: encendido ? `0 6px 20px -6px ${color}66` : undefined,
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-125"
                    style={{ backgroundColor: color }}
                  />
                  {a.nombre}
                </button>
              );
            })}
          </div>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              data-umami-event="hero_contanos_consulta"
              onClick={onConsultar}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary-dark px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(34_60_84_/_70%)] transition-all hover:-translate-y-0.5 hover:bg-primary"
            >
              Contanos tu consulta
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              data-umami-event="hero_diagnostico"
              onClick={onStartDiagnostic}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/70 px-7 py-3.5 text-sm font-semibold text-primary backdrop-blur-sm transition-colors hover:border-primary hover:bg-white"
            >
              <Gauge size={16} />
              Diagnóstico gratis en 1 minuto
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {CHECKS.map((label) => (
              <span key={label} className="flex items-center gap-2 text-sm text-ink-soft">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green/15">
                  <Check size={12} className="text-green" strokeWidth={3} />
                </span>
                {label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* El prisma 3D: la luz entra blanca y sale en colores; después se puede girar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative -mx-6 aspect-square sm:aspect-[5/4] lg:mx-0 lg:-mr-16"
          aria-hidden
        >
          {conWebGL ? (
            <ErrorDel3D respaldo={FOTO_PRISMA}>
              <Suspense fallback={null}>
                <PrismaVisual3D
                  rayos={RAYOS_3D}
                  activo={activo ? HACES.findIndex((h) => h.slug === activo) : null}
                  onListo={() => setIntroLista(true)}
                />
              </Suspense>
            </ErrorDel3D>
          ) : (
            FOTO_PRISMA
          )}
        </motion.div>
      </div>
    </section>
  );
}
