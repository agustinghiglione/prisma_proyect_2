import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Check, CircleCheck } from 'lucide-react';
import { moduloPorSlug, type Paquete } from '../data/modulos';

interface PaqueteCardProps {
  paquete: Paquete;
  indice: number;
  icono: LucideIcon;
  activo: boolean;
  onElegir: () => void;
  onConsultar: () => void;
}

/**
 * Tarjeta de un Paquete Prisma (estructura adaptada de 21st.dev · Pricing Cards).
 * Los colores salen de los módulos que conecta: el ícono, la franja y, cuando
 * está elegida, el borde. La elegida se destaca como la tarjeta "pop".
 */
export default function PaqueteCard({ paquete: p, indice, icono: Icono, activo, onElegir, onConsultar }: PaqueteCardProps) {
  const colores = p.modulos.map((slug) => moduloPorSlug(slug)?.color ?? '#345b78');
  const degradado = `linear-gradient(135deg, ${colores.join(', ')})`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 + indice * 0.08 }}
      animate={{ scale: activo ? 1.025 : 1 }}
      className="group relative h-full rounded-[26px] p-[1.5px] transition-shadow duration-300 hover:shadow-[0_22px_50px_rgba(34,60,84,0.14)]"
      style={{ background: activo ? degradado : 'var(--color-border)', boxShadow: activo ? '0 24px 60px rgba(34,60,84,0.18)' : undefined }}
    >
      {activo && (
        <span className="absolute -top-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-primary-dark px-3 py-1 text-[11px] font-semibold text-white shadow-soft">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" /> Tu elección
        </span>
      )}
      <article className="flex h-full flex-col rounded-[25px] bg-white p-6 transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_8px_20px_rgba(34,60,84,0.18)]"
            style={{ background: degradado }}
          >
            <Icono size={22} strokeWidth={2} />
          </span>
          <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-semibold text-primary">{p.etiqueta}</span>
        </div>

        <h4 className="mt-5 font-heading text-lg leading-snug font-bold text-ink">{p.nombre}</h4>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{p.paraQuien}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.modulos.map((slug) => {
            const m = moduloPorSlug(slug);
            return (
              <span key={slug} className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-ink">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m?.color }} />
                {m?.nombre}
              </span>
            );
          })}
        </div>

        <div className="my-5 flex h-1 overflow-hidden rounded-full">
          {colores.map((c, i) => (
            <span key={i} className="flex-1" style={{ backgroundColor: c }} />
          ))}
        </div>

        <ul className="grid gap-2.5">
          {p.incluye.map((i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-ink">
              <CircleCheck size={16} className="mt-0.5 shrink-0 text-green" />
              {i}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
          <p className="font-heading text-sm font-bold text-ink">Precio a medida</p>
          <p className="text-xs text-ink-soft">Te lo pasamos por escrito después de la primera conversación.</p>
          <button
            onClick={onElegir}
            className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
              activo ? 'bg-primary-dark text-white' : 'border border-primary text-primary hover:bg-primary hover:text-white'
            }`}
          >
            {activo ? (
              <>
                <Check size={16} strokeWidth={3} /> Elegido
              </>
            ) : (
              'Elegir este paquete'
            )}
          </button>
          <button
            onClick={onConsultar}
            className="mt-2 inline-flex w-full items-center justify-center gap-1 text-xs font-semibold text-primary/80 transition-colors hover:text-primary"
          >
            Consultar por este paquete <ArrowRight size={13} />
          </button>
        </div>
      </article>
    </motion.div>
  );
}
