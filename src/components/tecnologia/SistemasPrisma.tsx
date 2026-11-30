import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BellRing,
  CreditCard,
  FileText,
  Globe,
  MessageCircle,
  Package,
  Receipt,
  Send,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';

/**
 * Hub del asistente y las automatizaciones: a la izquierda lo que pasa en el negocio
 * (alguien consulta, paga, un pedido avanza), al centro el sistema de Prisma y a la
 * derecha lo que se resuelve solo. Rota entre ejemplos y se puede tocar.
 * Idea adaptada de "Automation Hub Hero" (21st.dev, wrapcoders).
 */
interface Regla {
  disparo: { nombre: string; icono: LucideIcon };
  accion: { nombre: string; icono: LucideIcon };
  titulo: string;
  texto: string;
  pasos: string[];
}

const REGLAS: Regla[] = [
  {
    disparo: { nombre: 'Un cliente consulta por WhatsApp o Instagram', icono: MessageCircle },
    accion: { nombre: 'Respuesta, turno o derivación al encargado', icono: UserCheck },
    titulo: 'Responde como lo harías vos',
    texto: 'Entiende la consulta, conoce tus productos y horarios, y responde. Si tiene una duda, te pregunta a vos o se la pasa a tu encargado.',
    pasos: ['Entiende', 'Responde', 'Si duda, te consulta'],
  },
  {
    disparo: { nombre: 'Mandaste un presupuesto', icono: FileText },
    accion: { nombre: 'Seguimiento al cliente', icono: Send },
    titulo: 'Ningún presupuesto queda en el aire',
    texto: 'Si el cliente no contesta, le vuelve a escribir a los días, con tu tono, y te avisa apenas responde.',
    pasos: ['Espera', 'Retoma', 'Te avisa'],
  },
  {
    disparo: { nombre: 'Te pagan con Mercado Pago', icono: CreditCard },
    accion: { nombre: 'Factura enviada', icono: Receipt },
    titulo: 'Cobrás y se factura solo',
    texto: 'Con cada pago sale la factura y le llega al cliente por mail, sin que la cargues a mano.',
    pasos: ['Cobra', 'Factura', 'Envía'],
  },
  {
    disparo: { nombre: 'Un pedido o trámite avanza', icono: Package },
    accion: { nombre: 'El cliente recibe la novedad', icono: BellRing },
    titulo: 'Tu cliente siempre sabe cómo va',
    texto: 'Cuando algo avanza, el cliente recibe el aviso y vos no tenés que escribirle uno por uno.',
    pasos: ['Detecta', 'Avisa', 'Registra'],
  },
];

const IZQ = [
  { x: 168, y: 88, cola: 'M 72 32 L 168 88', via: 'M 168 88 L 204 109 C 234 126.5, 256 186, 296 186 L 335 186' },
  { x: 204, y: 174, cola: 'M 138 174 L 204 174', via: 'M 204 174 C 248 174, 258 208, 298 208 L 335 208' },
  { x: 204, y: 266, cola: 'M 138 266 L 204 266', via: 'M 204 266 C 248 266, 258 232, 298 232 L 335 232' },
  { x: 168, y: 352, cola: 'M 72 408 L 168 352', via: 'M 168 352 L 204 331 C 234 313.5, 256 254, 296 254 L 335 254' },
];
const DER = [
  { x: 952, y: 88, cola: 'M 952 88 L 1048 32', via: 'M 785 186 L 824 186 C 864 186, 886 126.5, 916 109 L 952 88' },
  { x: 916, y: 174, cola: 'M 916 174 L 982 174', via: 'M 785 208 L 822 208 C 862 208, 872 174, 916 174' },
  { x: 916, y: 266, cola: 'M 916 266 L 982 266', via: 'M 785 232 L 822 232 C 862 232, 872 266, 916 266' },
  { x: 952, y: 352, cola: 'M 952 352 L 1048 408', via: 'M 785 254 L 824 254 C 864 254, 886 313.5, 916 331 L 952 352' },
];

function Nodo({ icono: Icono, nombre, activo, onActivar }: { icono: LucideIcon; nombre: string; activo: boolean; onActivar: () => void }) {
  return (
    <button
      type="button"
      onClick={onActivar}
      onMouseEnter={onActivar}
      aria-pressed={activo}
      aria-label={nombre}
      title={nombre}
      className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-200 ${
        activo ? 'border-gold bg-gold text-primary-dark shadow-[0_0_0_6px_rgba(228,177,94,0.18)]' : 'border-white/20 bg-white/10 text-white/80 hover:border-gold/60'
      }`}
    >
      <Icono size={20} strokeWidth={1.75} />
    </button>
  );
}

export default function SistemasPrisma({ onConsultar }: { onConsultar: () => void }) {
  const id = useId().replace(/:/g, '');
  const reducir = useReducedMotion();
  const [activa, setActiva] = useState(0);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (pausa || reducir) return;
    const t = window.setInterval(() => setActiva((a) => (a + 1) % REGLAS.length), 3800);
    return () => window.clearInterval(t);
  }, [pausa, reducir]);

  const regla = REGLAS[activa];
  const elegir = (i: number) => { setActiva(i); setPausa(true); };

  const boton = (
    <button
      onClick={onConsultar}
      className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-primary-dark transition-transform hover:-translate-y-0.5"
    >
      Contanos qué querés automatizar <ArrowRight size={15} />
    </button>
  );

  const centro = (
    <div className="flex flex-col items-center text-center">
      <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-gold">
        sistemas prisma
      </span>
      <motion.h3 key={regla.titulo} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 font-heading text-xl font-bold text-white xl:text-2xl">
        {regla.titulo}
      </motion.h3>
      <motion.p key={regla.texto} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mt-2 max-w-xs text-sm leading-relaxed text-white/75">
        {regla.texto}
      </motion.p>
      <ol className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-white/85" aria-label="Pasos">
        {regla.pasos.map((paso, i) => (
          <motion.li
            key={`${regla.titulo}-${paso}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.25 }}
            className="flex items-center gap-1.5"
          >
            {i > 0 && <span className="h-px w-3 bg-gold/60" aria-hidden />}
            <span className={`rounded-full px-2.5 py-1 ${i === regla.pasos.length - 1 ? 'bg-gold text-primary-dark' : 'bg-white/10'}`}>{paso}</span>
          </motion.li>
        ))}
      </ol>
      <div aria-live="polite" className="mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/70">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
        <span className="font-medium text-white">{regla.disparo.nombre}</span>
        <ArrowRight size={12} aria-hidden />
        <span className="font-medium text-white">{regla.accion.nombre}</span>
      </div>
    </div>
  );

  return (
    <div onMouseLeave={() => setPausa(false)}>
      {/* Escritorio: pistas curvas */}
      <div className="relative mx-auto hidden aspect-[1120/440] w-full lg:block">
        <svg viewBox="0 0 1120 440" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <rect x="335" y="62" width="450" height="316" rx="24" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" />
          {IZQ.map((p, i) => (
            <g key={`i${i}`} stroke="rgba(255,255,255,0.18)" strokeWidth="1.25" strokeLinecap="round">
              <path d={p.cola} strokeDasharray="3 5" /><path d={p.via} />
            </g>
          ))}
          {DER.map((p, i) => (
            <g key={`d${i}`} stroke="rgba(255,255,255,0.18)" strokeWidth="1.25" strokeLinecap="round">
              <path d={p.via} /><path d={p.cola} strokeDasharray="3 5" />
            </g>
          ))}
          {[IZQ[activa].via, DER[activa].via].map((d, k) => (
            <g key={`${id}-${activa}-${k}`}>
              <path d={d} stroke="rgba(228,177,94,0.55)" strokeWidth="1.75" strokeLinecap="round" />
              {!reducir && (
                <motion.path
                  d={d}
                  stroke="#e4b15e"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="28 280"
                  initial={{ strokeDashoffset: 28 }}
                  animate={{ strokeDashoffset: -260 }}
                  transition={{ duration: 2.2, delay: k * 0.9, repeat: Infinity, ease: 'linear' }}
                />
              )}
            </g>
          ))}
        </svg>
        {REGLAS.map((r, i) => (
          <div key={`n-i${i}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(IZQ[i].x / 1120) * 100}%`, top: `${(IZQ[i].y / 440) * 100}%` }}>
            <Nodo icono={r.disparo.icono} nombre={r.disparo.nombre} activo={activa === i} onActivar={() => elegir(i)} />
          </div>
        ))}
        {REGLAS.map((r, i) => (
          <div key={`n-d${i}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(DER[i].x / 1120) * 100}%`, top: `${(DER[i].y / 440) * 100}%` }}>
            <Nodo icono={r.accion.icono} nombre={r.accion.nombre} activo={activa === i} onActivar={() => elegir(i)} />
          </div>
        ))}
        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40 [writing-mode:vertical-rl] rotate-180">Lo que pasa</span>
        <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40 [writing-mode:vertical-rl]">Lo que se resuelve solo</span>
        <div className="absolute inset-y-0 left-[30.5%] right-[30.5%] flex items-center justify-center px-6">{centro}</div>
      </div>
      <div className="mt-6 hidden justify-center lg:flex">{boton}</div>

      {/* Celular y tablet */}
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 lg:hidden">
        <div className="grid grid-cols-4 gap-4">
          {REGLAS.map((r, i) => <Nodo key={`m-i${i}`} icono={r.disparo.icono} nombre={r.disparo.nombre} activo={activa === i} onActivar={() => elegir(i)} />)}
        </div>
        <div className="w-full rounded-2xl border border-white/15 bg-white/5 px-5 py-7">
          {centro}
          <div className="mt-5 flex justify-center">{boton}</div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {REGLAS.map((r, i) => <Nodo key={`m-d${i}`} icono={r.accion.icono} nombre={r.accion.nombre} activo={activa === i} onActivar={() => elegir(i)} />)}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-white/50"><Globe size={12} /> Arriba lo que pasa · abajo lo que se resuelve solo</p>
      </div>
    </div>
  );
}
