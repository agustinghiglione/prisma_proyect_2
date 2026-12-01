import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Escena 3D del Hero: pirámide de vidrio (base cuadrada), haz blanco que entra
 * y siete rayos de color que salen. La cámara arranca desde arriba, gira y baja
 * a una vista de tres cuartos; después de una pausa se puede girar con el mouse
 * o el dedo. Basado en el paquete "prisma-hero-3d" del programador.
 *
 * Cambios para la web de Prisma: TypeScript, el fondo de la escena con el tono
 * del Hero y bordes fundidos, sin animación de entrada si el visitante pidió reducir el
 * movimiento, en celular el gesto vertical sigue haciendo scroll, y para más
 * realismo: vidrio con transmisión y aberración cromática, reflejos de estudio,
 * sombra suave y rayos con halo.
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
  // Núcleo nítido + halo suave alrededor, para que se lea como luz y no como una barra.
  const length = endX - startX;
  return (
    <group position={[(startX + endX) / 2, y, 0]}>
      <mesh>
        <boxGeometry args={[length, width, width]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh userData={{ halo: true }}>
        <boxGeometry args={[length, width * 3.2, width * 3.2]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function GlassPyramid() {
  const geometry = useMemo(createSquarePyramidGeometry, []);
  const movil = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches, []);
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        {/* Vidrio con refracción real de lo que hay detrás, aberración cromática y doble cara. */}
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.6}
          samples={movil ? 4 : 8}
          resolution={movil ? 384 : 768}
          transmission={1}
          thickness={0.9}
          roughness={0.03}
          ior={1.5}
          chromaticAberration={0.08}
          anisotropicBlur={0.08}
          distortion={0.06}
          distortionScale={0.3}
          temporalDistortion={0}
          clearcoat={1}
          clearcoatRoughness={0.02}
          color="#f4fbff"
          attenuationColor="#dcefff"
          attenuationDistance={4}
        />
      </mesh>
      {/* Aristas finas para que el vidrio se lea sobre el fondo claro. */}
      <lineSegments>
        <edgesGeometry args={[geometry, 12]} />
        <lineBasicMaterial color="#b9d3e2" transparent opacity={0.55} />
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
    rainbow.current?.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      (m.material as THREE.MeshBasicMaterial).opacity = m.userData.halo ? rainbowOpacity * 0.12 : rainbowOpacity;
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

/** Sombra suave bajo el prisma: una textura con degradé radial (no depende de la placa de video). */
function SombraSuave() {
  const textura = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(34,60,84,0.32)');
    r.addColorStop(0.55, 'rgba(34,60,84,0.12)');
    r.addColorStop(1, 'rgba(34,60,84,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.15, 0.002, 0.1]}>
      <planeGeometry args={[4.2, 4.2]} />
      <meshBasicMaterial map={textura} transparent depthWrite={false} toneMapped={false} />
    </mesh>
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
      {/* Reflejos de estudio generados en el momento (sin descargar nada): dan los brillos del vidrio. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[6, 2, -1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#e4b15e" position={[3, 3, 5]} scale={2} />
      </Environment>
      <Piso />
      <SombraSuave />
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
