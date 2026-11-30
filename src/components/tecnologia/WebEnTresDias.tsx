import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Lock, MessageCircle } from 'lucide-react';

/**
 * Ventana de navegador que muestra cómo se arma una web en 3 días:
 * Día 1 estructura (wireframe), Día 2 diseño (marca y textos), Día 3 online
 * (dominio con candado y versión de celular). Avanza sola mientras está a la
 * vista; las pestañas se pueden tocar. El negocio es ficticio.
 * Idea adaptada de "Site Panel" (21st.dev, zakaria).
 */
const DIAS = [
  { n: 1, titulo: 'Estructura', texto: 'Ordenamos qué va en tu web y en qué orden.' },
  { n: 2, titulo: 'Diseño', texto: 'Tu marca, tus fotos y textos que venden.' },
  { n: 3, titulo: 'Online', texto: 'Publicada, con tu dominio y lista para el celular.' },
] as const;

const PASO_MS = 3200;

export default function WebEnTresDias() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.4 });
  const reducir = useReducedMotion();
  const [dia, setDia] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!visible || manual || reducir) return;
    const t = window.setInterval(() => setDia((d) => (d + 1) % 3), PASO_MS);
    return () => window.clearInterval(t);
  }, [visible, manual, reducir]);

  const disenio = dia >= 1;
  const online = dia === 2;

  return (
    <div ref={ref} className="relative">
      {/* Pestañas de días */}
      <div role="tablist" aria-label="Cómo se arma tu web" className="mb-4 grid grid-cols-3 gap-2">
        {DIAS.map((d, i) => (
          <button
            key={d.n}
            role="tab"
            aria-selected={dia === i}
            onClick={() => { setManual(true); setDia(i); }}
            className={`relative overflow-hidden rounded-2xl border px-3 py-2.5 text-left transition-colors ${
              dia === i ? 'border-primary bg-white shadow-soft' : 'border-border bg-white/50 hover:bg-white'
            }`}
          >
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">Día {d.n}</span>
            <span className="block font-heading text-sm font-bold text-ink">{d.titulo}</span>
            {dia === i && !manual && !reducir && (
              <motion.span
                key={`barra-${i}-${dia}`}
                className="absolute bottom-0 left-0 h-[3px] bg-gold"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: PASO_MS / 1000, ease: 'linear' }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Navegador */}
      <div className="relative rounded-2xl border border-border bg-white shadow-soft">
        <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <i className="h-2.5 w-2.5 rounded-full bg-[#e8a598]" />
            <i className="h-2.5 w-2.5 rounded-full bg-gold/70" />
            <i className="h-2.5 w-2.5 rounded-full bg-green/70" />
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs text-ink-soft">
            {online ? <Lock size={11} className="shrink-0 text-green" /> : <span className="h-2 w-2 shrink-0 rounded-full bg-border" />}
            <span className="truncate">{online ? 'ferreteriaeltornillo.com.ar' : disenio ? 'borrador · vista previa' : 'estructura'}</span>
          </div>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-b-2xl">
          {/* Grilla de trabajo del día 1 */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full text-primary transition-opacity duration-500"
            style={{ opacity: disenio ? 0 : 0.35 }}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path d="M0 18H100M0 55H100M0 82H100M50 0V100M25 0V100M75 0V100" stroke="currentColor" strokeWidth=".6" strokeDasharray="1.5 2.5" vectorEffect="non-scaling-stroke" fill="none" />
          </svg>

          {/* Fondo del diseño */}
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: disenio ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            style={{ background: 'linear-gradient(135deg,#1f2a33 0%,#2f4152 60%,#3b5367 100%)' }}
            aria-hidden
          />

          <div className="absolute inset-0 p-[5%]" role="img" aria-label={`Día ${dia + 1}: ${DIAS[dia].titulo}`}>
            {/* Barra de navegación */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`flex h-[11%] items-center justify-between rounded-lg px-[3%] transition-colors duration-500 ${
                disenio ? 'bg-transparent' : 'border border-dashed border-primary/40 bg-white'
              }`}
            >
              <span className={`font-heading text-[clamp(9px,1.6vw,15px)] font-extrabold tracking-tight transition-colors duration-500 ${disenio ? 'text-[#f2c14e]' : 'text-ink/30'}`}>
                {disenio ? 'EL TORNILLO' : '▭▭▭'}
              </span>
              <span className="flex gap-[6%]" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <i key={i} className={`block h-[3px] w-[clamp(14px,3vw,28px)] rounded transition-colors duration-500 ${disenio ? 'bg-white/60' : 'bg-ink/20'}`} />
                ))}
              </span>
            </motion.div>

            <div className="mt-[5%] grid h-[70%] grid-cols-[1.1fr_1fr] gap-[5%]">
              {/* Título */}
              <div className="flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {disenio ? (
                    <motion.div key="titulo" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                      <p className="text-[clamp(7px,1vw,11px)] font-semibold uppercase tracking-[0.18em] text-[#f2c14e]">Ferretería en Campana</p>
                      <p className="mt-[4%] font-heading text-[clamp(14px,2.9vw,30px)] font-extrabold leading-[1.02] text-white">
                        Todo para tu obra,<br />a una cuadra.
                      </p>
                      <p className="mt-[5%] text-[clamp(7px,1vw,11px)] leading-snug text-white/70">Pedí por WhatsApp y retirá en 30 minutos.</p>
                    </motion.div>
                  ) : (
                    <motion.div key="lineas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-[6%]">
                      <i className="block h-[clamp(6px,1vw,10px)] w-1/3 rounded bg-ink/15" />
                      <i className="block h-[clamp(12px,2.2vw,22px)] w-[90%] rounded bg-ink/25" />
                      <i className="block h-[clamp(12px,2.2vw,22px)] w-[70%] rounded bg-ink/25" />
                      <i className="block h-[clamp(6px,1vw,10px)] w-[60%] rounded bg-ink/15" />
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.span
                  layout
                  className={`mt-[7%] inline-flex w-fit items-center gap-1 rounded-full px-[6%] py-[2.5%] text-[clamp(7px,1vw,11px)] font-bold transition-colors duration-500 ${
                    disenio ? 'bg-[#25d366] text-white' : 'border border-dashed border-primary/40 text-ink/30'
                  }`}
                >
                  {disenio && <MessageCircle size={10} />}
                  {disenio ? 'Pedir por WhatsApp' : 'botón'}
                </motion.span>
              </div>

              {/* Imagen */}
              <div className={`relative overflow-hidden rounded-xl transition-colors duration-500 ${disenio ? 'bg-[#f2c14e]' : 'border border-dashed border-primary/40 bg-white'}`}>
                {disenio ? (
                  <motion.svg initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
                    <rect width="100" height="100" fill="#f2c14e" />
                    <g fill="none" stroke="#1f2a33" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M30 72 62 40" />
                      <path d="M58 30a12 12 0 1 0 12 12l-8 2-6-6z" />
                      <path d="M24 30h22M35 30v42" opacity=".35" />
                    </g>
                    <circle cx="78" cy="78" r="10" fill="#1f2a33" opacity=".12" />
                  </motion.svg>
                ) : (
                  <svg viewBox="0 0 100 100" className="h-full w-full text-primary/30" preserveAspectRatio="none" aria-hidden>
                    <path d="M0 0 100 100M100 0 0 100" stroke="currentColor" strokeWidth=".8" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
              </div>
            </div>
          </div>

          {/* Celular (día 3) */}
          <AnimatePresence>
            {online && (
              <motion.div
                initial={{ opacity: 0, y: 30, rotate: 4 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                className="absolute -bottom-[2%] right-[4%] w-[22%] rounded-[14%/7%] border-[3px] border-[#11181f] bg-[#1f2a33] p-[1.2%] shadow-2xl"
                aria-hidden
              >
                <div className="overflow-hidden rounded-[12%/6%] bg-[#2f4152]">
                  <div className="px-[10%] pt-[16%] pb-[10%]">
                    <p className="font-heading text-[clamp(5px,0.8vw,9px)] font-extrabold text-[#f2c14e]">EL TORNILLO</p>
                    <p className="mt-[10%] font-heading text-[clamp(7px,1.15vw,13px)] font-extrabold leading-tight text-white">Todo para tu obra, a una cuadra.</p>
                    <span className="mt-[12%] block rounded-full bg-[#25d366] py-[6%] text-center text-[clamp(4px,0.7vw,8px)] font-bold text-white">WhatsApp</span>
                  </div>
                  <div className="aspect-square bg-[#f2c14e]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sello de publicada */}
          <AnimatePresence>
            {online && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.25 }}
                className="absolute left-[5%] bottom-[5%] inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-ink shadow-soft"
              >
                <span className="h-2 w-2 rounded-full bg-green" /> Publicada
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
        <strong className="text-ink">Día {dia + 1} · {DIAS[dia].titulo}.</strong> {DIAS[dia].texto}
      </p>
    </div>
  );
}
