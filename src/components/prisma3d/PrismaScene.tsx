import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Escena 3D del Hero: pirámide de vidrio (base cuadrada), haz blanco que entra
 * y siete rayos de color que salen. La cámara arranca desde arriba, gira y baja
 * a una vista de tres cuartos; después de una pausa se puede girar con el mouse
 * o el dedo. Basado en el paquete "prisma-hero-3d" del programador.
 *
 * Cambios para la web de Prisma: TypeScript, el fondo de la escena con el tono
 * del Hero y bordes fundidos, sin animación de entrada si el visitante pidió reducir el
 * movimiento, y en celular el gesto vertical sigue haciendo scroll.
 */
const INTRO_MOVE_SECONDS = 4.5;
const HOLD_SECONDS = 1.0;
const INTRO_SECONDS = INTRO_MOVE_SECONDS + HOLD_SECONDS;

const SPECTRUM = [
  '#ff2929', // rojo, abajo
  '#ff8a22', // naranja
  '#ffd52b', // amarillo
  '#42c96b', // verde
  '#43d8df', // celeste
  '#3478ff', // azul
  '#9257e8', // violeta, arriba
];

const START = new THREE.Vector3(0.05, 7.2, 0.15);
const FINISH = new THREE.Vector3(4.25, 3.15, 6.0);
const TARGET = new THREE.Vector3(0, 0.75, 0);
const EJE_Y = new THREE.Vector3(0, 1, 0);

type V3 = [number, number, number];

function createSquarePyramidGeometry() {
  // Cuatro caras laterales iguales y una base cuadrada: el ápice queda centrado.
  const apex: V3 = [0, 2.05, 0];
  const corners: V3[] = [
    [-1.12, 0, -1.12],
    [1.12, 0, -1.12],
    [1.12, 0, 1.12],
    [-1.12, 0, 1.12],
  ];
  const vertices: number[] = [];
  const tri = (a: V3, b: V3, c: V3) => vertices.push(...a, ...b, ...c);
  for (let i = 0; i < 4; i += 1) tri(corners[i], corners[(i + 1) % 4], apex);
  tri(corners[0], corners[2], corners[1]);
  tri(corners[0], corners[3], corners[2]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function LightBeam({ startX, endX, y, color, width = 0.025 }: { startX: number; endX: number; y: number; color: string; width?: number }) {
  const length = endX - startX;
  return (
    <mesh position={[(startX + endX) / 2, y, 0]}>
      <boxGeometry args={[length, width, width]} />
      <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function GlassPyramid() {
  const geometry = useMemo(createSquarePyramidGeometry, []);
  return (
    <group>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#eaf7ff"
          metalness={0}
          roughness={0.035}
          transmission={0.98}
          thickness={0.8}
          ior={1.52}
          clearcoat={1}
          clearcoatRoughness={0.025}
          transparent
          opacity={1}
          side={THREE.DoubleSide}
          attenuationColor="#d8efff"
          attenuationDistance={5}
        />
      </mesh>
      {/* Aristas finas para que el vidrio se lea sobre el fondo claro. */}
      <lineSegments>
        <edgesGeometry args={[geometry, 12]} />
        <lineBasicMaterial color="#a9c9dc" transparent opacity={0.8} />
      </lineSegments>
    </group>
  );
}

/** Piso del mismo tono que el fondo: no marca horizonte y el vidrio refracta algo parejo. */
function Piso() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshBasicMaterial color="#f6f5f2" toneMapped={false} />
    </mesh>
  );
}

function AnimatedStage({ saltarIntro, onIntroComplete }: { saltarIntro: boolean; onIntroComplete: () => void }) {
  const group = useRef<THREE.Group>(null);
  const whiteBeam = useRef<THREE.Mesh>(null);
  const rainbow = useRef<THREE.Group>(null);
  const elapsed = useRef(saltarIntro ? INTRO_SECONDS + 1 : 0);
  const notified = useRef(false);
  const posicion = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    elapsed.current += delta;
    const t = elapsed.current;
    const progress = THREE.MathUtils.clamp(t / INTRO_MOVE_SECONDS, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    if (t < INTRO_MOVE_SECONDS) {
      if (group.current) group.current.rotation.y = -0.22 + eased * 0.22;
      // De la vista cenital a la vista de tres cuartos, girando alrededor del prisma.
      posicion.copy(START).lerp(FINISH, eased).applyAxisAngle(EJE_Y, eased * 0.13);
      state.camera.position.copy(posicion);
      state.camera.lookAt(TARGET);
    } else if (!notified.current) {
      if (group.current) group.current.rotation.y = 0;
      state.camera.position.copy(FINISH);
      state.camera.lookAt(TARGET);
      if (t >= INTRO_SECONDS) {
        notified.current = true;
        onIntroComplete();
      }
    }

    const whiteOpacity = THREE.MathUtils.clamp((t - 1.7) / 0.8, 0, 0.78);
    if (whiteBeam.current) (whiteBeam.current.material as THREE.MeshBasicMaterial).opacity = whiteOpacity;
    const rainbowOpacity = THREE.MathUtils.clamp((t - 2.8) / 1.0, 0, 0.82);
    rainbow.current?.children.forEach((beam) => {
      ((beam as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = rainbowOpacity;
    });
  });

  return (
    <group ref={group}>
      <GlassPyramid />
      {/* Haz blanco que entra por la izquierda. */}
      <mesh ref={whiteBeam} position={[-2.275, 1.02, 0]}>
        <boxGeometry args={[3.45, 0.045, 0.045]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Siete rayos de color: rojo abajo, violeta arriba. */}
      <group ref={rainbow}>
        {SPECTRUM.map((color, index) => (
          <LightBeam key={color} startX={0.78} endX={4.35} y={0.7 + index * 0.105} color={color} width={0.035} />
        ))}
      </group>
      <pointLight position={[-3, 2.2, 2]} intensity={75} color="#d8efff" distance={10} />
      <pointLight position={[3, 2.5, -2]} intensity={55} color="#ffffff" distance={9} />
    </group>
  );
}

/** En pantallas táctiles, el gesto vertical tiene que seguir haciendo scroll de la página. */
function PermitirScrollTactil() {
  const { gl } = useThree();
  useEffect(() => {
    const t = window.setTimeout(() => { gl.domElement.style.touchAction = 'pan-y'; }, 0);
    return () => window.clearTimeout(t);
  }, [gl]);
  return null;
}

export default function PrismaScene({ onListo }: { onListo?: () => void }) {
  const saltarIntro = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const [introComplete, setIntroComplete] = useState(false);

  return (
    <>
      {/* Fondo claro dentro de la escena: el vidrio necesita algo que refractar. El borde se funde con el Hero por CSS. */}
      <color attach="background" args={['#f6f5f2']} />
      <ambientLight intensity={1.35} />
      <hemisphereLight args={['#ffffff', '#d8e4ee', 1.1]} />
      <directionalLight position={[-4, 7, 5]} intensity={2.6} color="#ffffff" />
      <directionalLight position={[4, 5, -4]} intensity={1.8} color="#d9efff" />
      <Piso />
      <AnimatedStage
        saltarIntro={saltarIntro}
        onIntroComplete={() => { setIntroComplete(true); onListo?.(); }}
      />
      <OrbitControls
        makeDefault
        enabled={introComplete}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2.05}
        rotateSpeed={0.65}
        target={[0, 0.75, 0]}
      />
      <PermitirScrollTactil />
    </>
  );
}
