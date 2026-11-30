import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * El prisma que se arma: un haz de luz entra por la izquierda y sale abierto en
 * un rayo de color por cada módulo elegido. Sin módulos, la luz atraviesa el
 * prisma sin dividirse.
 */
interface Rayo {
  slug: string;
  color: string;
  nombre: string;
}

/** Aclara un color para que el rayo se vea sobre el fondo oscuro. */
function aclarar(hex: string, k = 0.3) {
  const n = parseInt(hex.replace('#', ''), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `rgb(${c.join(',')})`;
}

const ENTRADA = { x: 92, y: 92 };
const SALIDA = { x: 149, y: 86 };

export default function PrismaVivo({ rayos }: { rayos: Rayo[] }) {
  const reducir = useReducedMotion();
  const n = rayos.length;
  // Abanico de salida: más módulos, más abierto.
  const apertura = Math.min(118, 26 + n * 18);
  const yFinal = (i: number) => (n <= 1 ? SALIDA.y + 6 : SALIDA.y - apertura / 2 + (apertura / (n - 1)) * i + 10);

  return (
    <svg viewBox="0 0 320 170" className="h-auto w-full" role="img" aria-label={n ? `Tu Prisma con ${n} ${n === 1 ? 'color' : 'colores'}` : 'Tu Prisma, todavía sin colores'}>
      <defs>
        <linearGradient id="pv-cara" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>
        <filter id="pv-brillo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      {/* Haz de luz que entra */}
      <path d={`M0 104 L${ENTRADA.x} ${ENTRADA.y}`} stroke="#faf8f5" strokeWidth="5" strokeLinecap="round" opacity="0.25" filter="url(#pv-brillo)" />
      <motion.path
        d={`M0 104 L${ENTRADA.x} ${ENTRADA.y}`}
        stroke="#faf8f5"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="10 8"
        animate={reducir ? undefined : { strokeDashoffset: [0, -36] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      />

      {/* Recorrido interno */}
      <path d={`M${ENTRADA.x} ${ENTRADA.y} L${SALIDA.x} ${SALIDA.y}`} stroke="#faf8f5" strokeWidth="1.5" opacity="0.5" />

      {/* Rayos de salida, uno por módulo */}
      <AnimatePresence>
        {n === 0 ? (
          <motion.path
            key="blanco"
            d={`M${SALIDA.x} ${SALIDA.y} L320 ${SALIDA.y + 10}`}
            stroke="#faf8f5"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        ) : (
          rayos.map((r, i) => (
            <g key={r.slug}>
              <motion.path
                d={`M${SALIDA.x} ${SALIDA.y} L320 ${yFinal(i)}`}
                stroke={aclarar(r.color, 0.15)}
                strokeWidth="8"
                strokeLinecap="round"
                filter="url(#pv-brillo)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.45, d: `M${SALIDA.x} ${SALIDA.y} L320 ${yFinal(i)}` }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.path
                d={`M${SALIDA.x} ${SALIDA.y} L320 ${yFinal(i)}`}
                stroke={aclarar(r.color)}
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, d: `M${SALIDA.x} ${SALIDA.y} L320 ${yFinal(i)}` }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
            </g>
          ))
        )}
      </AnimatePresence>

      {/* El prisma */}
      <motion.g animate={reducir || n === 0 ? undefined : { scale: [1, 1.03, 1] }} key={n} transition={{ duration: 0.45 }} style={{ transformOrigin: '122px 92px' }}>
        <path d="M122 22 L172 140 L72 140 Z" fill="url(#pv-cara)" stroke="#faf8f5" strokeOpacity="0.7" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M122 22 L134 140" stroke="#faf8f5" strokeOpacity="0.18" strokeWidth="1" />
        {n > 0 && (
          <path d="M122 22 L172 140 L72 140 Z" fill={rayos[n - 1].color} opacity="0.12" />
        )}
      </motion.g>
    </svg>
  );
}
