import { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import PrismaScene, { type RayoPrisma } from './PrismaScene';

/**
 * Columna visual del Hero: el prisma 3D en un Canvas; los bordes se funden con el fondo del Hero.
 * Se carga aparte (lazy) desde Hero.tsx para que three.js no demore el resto
 * de la página. Cuando termina la animación de entrada aparece la ayuda para
 * girarlo.
 */
export default function PrismaVisual3D({ rayos, activo, onListo }: { rayos: RayoPrisma[]; activo: number | null; onListo?: () => void }) {
  const [listo, setListo] = useState(false);
  const etiqueta = useRef<HTMLDivElement>(null);
  const rayo = activo != null ? rayos[activo] : null;
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_60%_58%_at_50%_50%,black_55%,transparent_100%)]">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0.05, 7.2, 0.15], fov: 38, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
        aria-label="Prisma de vidrio: la luz entra blanca y sale en un color por servicio. Arrastrá para girarlo."
        role="img"
      >
        <Suspense fallback={null}>
          <PrismaScene onListo={() => { setListo(true); onListo?.(); }} rayos={rayos} activo={activo} etiqueta={etiqueta} />
        </Suspense>
      </Canvas>
      </div>
      {/* Etiqueta del servicio encendido: la escena la mueve al final de su rayo. */}
      <div
        ref={etiqueta}
        aria-hidden
        style={{ opacity: 0 }}
        className="pointer-events-none absolute top-0 left-0 hidden items-center gap-2 whitespace-nowrap rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-soft backdrop-blur-md transition-opacity duration-300 sm:flex"
      >
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: rayo?.color }} />
        {rayo?.nombre}
      </div>
      <span
        aria-hidden
        className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80 transition-opacity duration-700 ${listo ? 'opacity-100' : 'opacity-0'}`}
      >
        Arrastrá para girar el prisma
      </span>
    </div>
  );
}
