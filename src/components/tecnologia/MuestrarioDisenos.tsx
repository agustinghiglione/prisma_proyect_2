import { useReducedMotion } from 'framer-motion';

/**
 * Cinta de diseños de ejemplo para distintos rubros. Son marcas ficticias,
 * dibujadas con CSS (no son trabajos de clientes) y así se aclara en la web.
 */
interface Muestra {
  marca: string;
  rubro: string;
  titulo: string;
  boton: string;
  fondo: string;
  tinta: string;
  acento: string;
  forma: 'circulo' | 'arco' | 'barras' | 'ola';
}

const MUESTRAS: Muestra[] = [
  { marca: 'Fuerza Norte', rubro: 'Gimnasio', titulo: 'Tu primera clase es gratis.', boton: 'Reservá tu clase', fondo: '#111418', tinta: '#ffffff', acento: '#d7ff3f', forma: 'barras' },
  { marca: 'Lumière', rubro: 'Estética', titulo: 'Tu piel, en buenas manos.', boton: 'Sacá turno', fondo: '#f6ece6', tinta: '#4a2f2a', acento: '#c98b7a', forma: 'arco' },
  { marca: 'La Espiga', rubro: 'Panadería', titulo: 'Pan del día, desde las 7.', boton: 'Ver el menú', fondo: '#fbf3e2', tinta: '#3d2a14', acento: '#d9822b', forma: 'circulo' },
  { marca: 'Patas', rubro: 'Veterinaria', titulo: 'Guardia todos los días.', boton: 'Llamanos ahora', fondo: '#e9f4f1', tinta: '#12403a', acento: '#2a9d8f', forma: 'ola' },
  { marca: 'Casa Río', rubro: 'Inmobiliaria', titulo: 'Tu próxima casa, en Pilar.', boton: 'Ver propiedades', fondo: '#1d2b3a', tinta: '#ffffff', acento: '#e4b15e', forma: 'arco' },
  { marca: 'Moto Sur', rubro: 'Taller', titulo: 'Service en el día.', boton: 'Pedí presupuesto', fondo: '#f2f2f0', tinta: '#1a1a1a', acento: '#e63c2f', forma: 'barras' },
];

function Forma({ forma, acento, tinta }: Pick<Muestra, 'forma' | 'acento' | 'tinta'>) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="100" height="100" fill={acento} opacity="0.18" />
      {forma === 'circulo' && <circle cx="55" cy="55" r="34" fill={acento} />}
      {forma === 'arco' && <path d="M15 100V55a35 35 0 0 1 70 0v45z" fill={acento} />}
      {forma === 'barras' && [20, 42, 64].map((x, i) => <rect key={x} x={x} y={70 - i * 18} width="16" height={30 + i * 18} rx="3" fill={acento} />)}
      {forma === 'ola' && <path d="M0 60q25-20 50 0t50 0v40H0z" fill={acento} />}
      <circle cx="80" cy="22" r="6" fill={tinta} opacity="0.15" />
    </svg>
  );
}

function MiniWeb({ m }: { m: Muestra }) {
  return (
    <figure className="w-[260px] shrink-0 sm:w-[300px]">
      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-soft">
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-2" aria-hidden>
          <i className="h-2 w-2 rounded-full bg-border" /><i className="h-2 w-2 rounded-full bg-border" /><i className="h-2 w-2 rounded-full bg-border" />
        </div>
        <div className="grid aspect-[16/10] grid-cols-[1.15fr_1fr] gap-3 p-4" style={{ background: m.fondo, color: m.tinta }}>
          <div className="flex flex-col justify-center">
            <p className="font-heading text-[10px] font-extrabold tracking-[0.12em]" style={{ color: m.acento }}>{m.marca.toUpperCase()}</p>
            <p className="mt-1.5 font-heading text-[17px] font-extrabold leading-[1.08]">{m.titulo}</p>
            <span className="mt-3 w-fit rounded-full px-2.5 py-1 text-[9px] font-bold" style={{ background: m.acento, color: m.fondo }}>{m.boton}</span>
          </div>
          <div className="overflow-hidden rounded-lg"><Forma forma={m.forma} acento={m.acento} tinta={m.tinta} /></div>
        </div>
      </div>
      <figcaption className="mt-2 text-xs text-ink-soft">
        <span className="font-semibold text-ink">{m.rubro}</span> · {m.marca}
      </figcaption>
    </figure>
  );
}

export default function MuestrarioDisenos() {
  const reducir = useReducedMotion();
  const fila = [...MUESTRAS, ...MUESTRAS];
  return (
    <div className="relative">
      <div
        className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
        aria-label="Ejemplos de diseño de páginas web para distintos rubros"
      >
        <div
          className="flex w-max gap-6 py-2 hover:[animation-play-state:paused]"
          style={reducir ? undefined : { animation: 'muestrario 48s linear infinite' }}
        >
          {fila.map((m, i) => <MiniWeb key={`${m.marca}-${i}`} m={m} />)}
        </div>
      </div>
      <style>{'@keyframes muestrario{from{transform:translateX(0)}to{transform:translateX(-50%)}}'}</style>
    </div>
  );
}
