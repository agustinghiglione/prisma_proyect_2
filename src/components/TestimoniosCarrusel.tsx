import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { testimoniosVisibles } from '../data/clientes';
import { moduloPorSlug } from '../data/modulos';

const iniciales = (nombre: string) =>
  nombre
    .replace(/[[\]]/g, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const INTERVALO = 7000;

/**
 * Reseñas de clientes de a una, en carrusel. Pasa sola cada 7 s, se pausa
 * al pasar el mouse o al tocar una flecha, y respeta "reducir movimiento".
 * En el sitio publicado solo aparecen las reseñas aprobadas.
 */
export default function TestimoniosCarrusel() {
  const testimonios = testimoniosVisibles();
  const reducir = useReducedMotion();
  const [actual, setActual] = useState(0);
  const [dir, setDir] = useState(1);
  const [pausa, setPausa] = useState(false);
  const total = testimonios.length;

  useEffect(() => {
    if (pausa || reducir || total < 2) return;
    const t = window.setInterval(() => {
      setDir(1);
      setActual((a) => (a + 1) % total);
    }, INTERVALO);
    return () => window.clearInterval(t);
  }, [pausa, reducir, total]);

  if (total === 0) return null;

  const ir = (i: number, d: number) => {
    setDir(d);
    setActual((i + total) % total);
    setPausa(true);
  };
  const t = testimonios[actual];

  return (
    <div
      id="clientes"
      className="mt-16 scroll-mt-24"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Clientes</p>
          <h3 className="mt-2 font-heading text-2xl font-bold text-primary sm:text-3xl">
            Lo que cuentan quienes ya trabajaron con nosotros.
          </h3>
        </div>
        {total > 1 && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => ir(actual - 1, -1)}
              aria-label="Reseña anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-primary transition-colors hover:border-primary"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => ir(actual + 1, 1)}
              aria-label="Reseña siguiente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-primary transition-colors hover:border-primary"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <div className="relative mt-6 overflow-hidden rounded-3xl border border-border bg-white shadow-soft" aria-live="polite">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.figure
            key={actual}
            custom={dir}
            initial={reducir ? { opacity: 0 } : { opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducir ? { opacity: 0 } : { opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative grid gap-6 p-7 sm:p-10 lg:grid-cols-[auto_1fr] lg:gap-10"
          >
            {!t.aprobado && (
              <span className="absolute top-4 right-4 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-dark">
                Borrador · falta aprobación
              </span>
            )}
            <Quote size={40} className="text-gold" />
            <div>
              <blockquote className="font-heading text-lg leading-relaxed text-ink sm:text-xl">“{t.texto}”</blockquote>
              <figcaption className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <span className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-bold text-primary">
                    {iniciales(t.nombre)}
                  </span>
                  <span>
                    <span className="block font-heading font-semibold text-ink">{t.nombre}</span>
                    <span className="block text-sm text-ink-soft">{t.detalle}</span>
                  </span>
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {t.modulos.map((slug) => {
                    const m = moduloPorSlug(slug);
                    return m ? (
                      <span
                        key={slug}
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
                        style={{ backgroundColor: m.color }}
                      >
                        {m.nombre}
                      </span>
                    ) : null;
                  })}
                </span>
              </figcaption>
            </div>
          </motion.figure>
        </AnimatePresence>
      </div>

      {total > 1 && (
        <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Elegir reseña">
          {testimonios.map((x, i) => (
            <button
              key={x.nombre + i}
              type="button"
              role="tab"
              aria-selected={i === actual}
              aria-label={`Reseña ${i + 1} de ${total}`}
              onClick={() => ir(i, i > actual ? 1 : -1)}
              className={`h-2 rounded-full transition-all duration-300 ${i === actual ? 'w-8 bg-primary' : 'w-2 bg-primary/25 hover:bg-primary/50'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
