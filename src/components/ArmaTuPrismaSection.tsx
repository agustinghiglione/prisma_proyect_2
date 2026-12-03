import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Building2, Check, Globe, Plus, Receipt, Sparkles, TrendingUp } from 'lucide-react';
import { MODULOS, PAQUETES, moduloPorSlug } from '../data/modulos';
import PaqueteCard from './PaqueteCard';
import CrucesSection from './CrucesSection';
import PrismaVivo from './visuals/PrismaVivo';

interface ArmaTuPrismaSectionProps {
  onConsultar: (contexto: string) => void;
}

/**
 * "Armá tu Prisma" (reemplaza a Planes). Cada módulo es un color del prisma:
 * el visitante activa los que necesita o elige un paquete, ve su combinación
 * y pide la propuesta con esos módulos ya cargados en el formulario.
 */
export default function ArmaTuPrismaSection({ onConsultar }: ArmaTuPrismaSectionProps) {
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [paquete, setPaquete] = useState<string | null>(null);
  // En celular el panel "Tu Prisma" queda debajo de los módulos: mientras la
  // sección está en pantalla, una barra fija muestra lo elegido.
  const [enPantalla, setEnPantalla] = useState(false);
  useEffect(() => {
    const el = document.querySelector('#arma-tu-prisma');
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setEnPantalla(e.isIntersecting), { threshold: 0.05 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const alternar = (slug: string) => {
    setPaquete(null);
    setElegidos((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const elegirPaquete = (nombre: string, modulos: string[]) => {
    setPaquete(nombre);
    setElegidos(modulos);
    document.querySelector('#tu-prisma')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Mantener el orden del listado de módulos.
  const seleccion = MODULOS.filter((m) => elegidos.includes(m.slug));

  const pedirPropuesta = () => {
    const nombres = seleccion.map((m) => m.nombre).join(', ');
    const base = paquete ? `Me interesa el paquete "${paquete}" (${nombres}). ` : `Quiero armar mi Prisma con: ${nombres}. `;
    onConsultar(`${base}Mi negocio es: `);
  };

  // Orden (v6): armá tu Prisma → la firma Prisma (cruces) → paquetes.
  // Las tres comparten estado: elegir un paquete actualiza "Tu Prisma".
  return (
    <>
    <section id="arma-tu-prisma" className="relative bg-sand px-6 pt-4 pb-16 lg:px-10">
      {/* Ancla de compatibilidad: enlaces viejos apuntan a #planes */}
      <span id="planes" aria-hidden className="absolute top-0" />
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Armá tu Prisma</p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-primary sm:text-4xl">
            Elegí los colores de tu Prisma.
          </h2>
          <p className="mt-4 leading-relaxed text-ink-soft">
            Como la luz en un prisma, tu negocio tiene varias partes. Activá los módulos que
            necesitás, o empezá por un paquete armado, y te pasamos la propuesta.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          {/* Módulos */}
          <div className="grid gap-3 sm:grid-cols-2">
            {MODULOS.map((m) => {
              const activo = elegidos.includes(m.slug);
              return (
                <button
                  key={m.slug}
                  onClick={() => alternar(m.slug)}
                  aria-pressed={activo}
                  className={`group relative flex flex-col rounded-2xl border bg-white p-5 text-left shadow-soft transition-all hover:-translate-y-0.5 ${
                    activo ? 'border-transparent' : 'border-border'
                  }`}
                  style={activo ? { boxShadow: `0 0 0 2px ${m.color}, 0 12px 32px rgba(34,60,84,0.08)` } : undefined}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: m.color }} />
                      <span className="font-heading font-semibold text-ink">{m.nombre}</span>
                    </span>
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors"
                      style={
                        activo
                          ? { backgroundColor: m.color, borderColor: m.color, color: '#fff' }
                          : { borderColor: 'var(--color-border)', color: 'var(--color-ink-soft)' }
                      }
                    >
                      {activo ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={2.5} />}
                    </span>
                  </span>
                  {m.principal && (
                    <span className="mt-2 self-start rounded-full bg-gold/20 px-2 py-0.5 text-[11px] font-semibold text-primary-dark">
                      Módulo principal
                    </span>
                  )}
                  <span className="mt-2 text-sm text-ink-soft">{m.resumen}</span>
                  <span className="mt-3 grid gap-1">
                    {m.incluye.map((i) => (
                      <span key={i} className="flex items-start gap-1.5 text-xs text-ink">
                        <Check size={12} strokeWidth={2.5} className="mt-0.5 shrink-0 text-green" />
                        {i}
                      </span>
                    ))}
                  </span>
                  {m.desde && <span className="mt-3 text-xs font-semibold text-primary">{m.desde}</span>}
                </button>
              );
            })}
          </div>

          {/* Tu Prisma */}
          <aside
            id="tu-prisma"
            className="rounded-3xl bg-gradient-to-br from-primary-dark to-primary p-7 text-white shadow-soft lg:sticky lg:top-28"
          >
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              <Sparkles size={14} /> Tu Prisma
            </p>

            {/* El prisma se arma con los colores elegidos */}
            <div className="mt-4 -mx-2">
              <PrismaVivo rayos={seleccion.map((m) => ({ slug: m.slug, color: m.color, nombre: m.nombre }))} />
            </div>

            {seleccion.length === 0 ? (
              <p className="mt-5 text-sm leading-relaxed text-white/75">
                La luz todavía pasa sin dividirse. Tocá los módulos que necesitás, o elegí un paquete más abajo, y mirá cómo se arma tu Prisma.
              </p>
            ) : (
              <>
                {paquete && <p className="mt-5 font-heading text-lg font-semibold">{paquete}</p>}
                <ul className={`${paquete ? 'mt-3' : 'mt-5'} grid gap-2`}>
                  {seleccion.map((m) => (
                    <li key={m.slug} className="flex items-center gap-2 text-sm">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                      {m.nombre}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <p className="mt-6 text-xs leading-relaxed text-white/65">
              El precio depende de lo que elijas y del tamaño de tu negocio. Te lo pasamos por
              escrito después de la primera conversación, sin letra chica.
            </p>

            <button
              onClick={pedirPropuesta}
              disabled={seleccion.length === 0}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-primary-dark transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              Pedir mi propuesta <ArrowRight size={16} />
            </button>
          </aside>
        </div>

        <AnimatePresence>
          {enPantalla && seleccion.length > 0 && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="fixed left-4 right-[88px] bottom-5 z-40 flex items-center gap-3 rounded-2xl bg-primary-dark p-3 pl-4 text-white shadow-soft lg:hidden"
            >
              <span className="flex h-2.5 w-10 shrink-0 overflow-hidden rounded-full">
                {seleccion.map((m) => (
                  <span key={m.slug} className="flex-1" style={{ backgroundColor: m.color }} />
                ))}
              </span>
              <span className="flex-1 whitespace-nowrap text-sm">
                {seleccion.length} {seleccion.length === 1 ? 'módulo' : 'módulos'}
              </span>
              <button
                onClick={pedirPropuesta}
                className="whitespace-nowrap rounded-full bg-gold px-4 py-2 text-sm font-semibold text-primary-dark"
              >
                Pedir propuesta
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>

    <CrucesSection />

    <section id="paquetes" className="relative overflow-hidden bg-sand px-6 pt-6 pb-24 lg:px-10">
      {/* Líneas que se dibujan al entrar (adaptado de 21st.dev · Pricing Cards) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {['22%', '58%'].map((top, i) => (
          <motion.span
            key={top}
            className="absolute right-0 left-0 h-px origin-center bg-primary/10"
            style={{ top }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
        {['12%', '50%', '88%'].map((left, i) => (
          <motion.span
            key={left}
            className="absolute top-0 bottom-0 hidden w-px origin-top bg-primary/[0.07] lg:block"
            style={{ left }}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.25 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Paquetes Prisma</p>
          <h3 className="mt-3 font-heading text-3xl font-bold text-primary sm:text-4xl">Combinaciones listas para empezar.</h3>
          <p className="mt-3 text-ink-soft">
            Pensadas para situaciones que vemos seguido. Cada una conecta varias áreas del mismo equipo. Elegí la que se
            parece a tu negocio y la ajustamos juntos.
          </p>
        </motion.div>

        <div className="mt-12 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAQUETES.map((p, i) => (
            <PaqueteCard
              key={p.nombre}
              paquete={p}
              indice={i}
              icono={[Receipt, Globe, Building2, TrendingUp][i] ?? Sparkles}
              activo={paquete === p.nombre}
              onElegir={() => elegirPaquete(p.nombre, p.modulos)}
              onConsultar={() => onConsultar(`Me interesa el paquete "${p.nombre}". Mi negocio es: `)}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-background/80 px-6 py-5 text-center backdrop-blur sm:flex-row sm:text-left"
        >
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">¿Ninguna se parece a tu negocio?</span> Armá tu propia combinación o
            contanos tu caso.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => document.querySelector('#arma-tu-prisma')?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              Armá tu Prisma
            </button>
            <button
              onClick={() => onConsultar('Quiero contarles mi caso. Mi negocio es: ')}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              Contanos tu caso <ArrowRight size={15} />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
    </>
  );
}
