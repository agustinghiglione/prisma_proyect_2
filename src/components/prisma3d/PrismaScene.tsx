import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Escena 3D del Hero: pirámide de vidrio (base cuadrada), haz blanco que entra,
 * cruza el vidrio y sale abierto en un rayo por servicio, con el color de cada
 * uno; el servicio elegido en el Hero enciende su rayo. La cámara arranca desde arriba, gira y baja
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

// Puntos donde la luz entra y sale del prisma (en el plano z = 0, sobre las caras izquierda y derecha).
const ENTRADA = new THREE.Vector3(-0.565, 1.02, 0);
const SALIDA = new THREE.Vector3(0.585, 0.96, 0);
const LARGO_RAYO = 3.9;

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

export interface RayoPrisma {
  color: string;
  nombre: string;
}

const EJE_CILINDRO = new THREE.Vector3(0, 1, 0);

/** Cilindro entre dos puntos (núcleo o halo de un rayo). */
function Tramo({ desde, hasta, radio, color, nombre }: { desde: THREE.Vector3; hasta: THREE.Vector3; radio: number; color: string; nombre: string }) {
  const { posicion, giro, largo } = useMemo(() => {
    const d = hasta.clone().sub(desde);
    return {
      posicion: desde.clone().add(hasta).multiplyScalar(0.5),
      giro: new THREE.Quaternion().setFromUnitVectors(EJE_CILINDRO, d.clone().normalize()),
      largo: d.length(),
    };
  }, [desde, hasta]);
  return (
    <mesh name={nombre} position={posicion} quaternion={giro}>
      <cylinderGeometry args={[radio, radio, largo, 12, 1, true]} />
      <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function GlassPyramid() {
  const geometry = useMemo(createSquarePyramidGeometry, []);
  const movil = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches, []);
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        {/* Vidrio macizo: refracta lo de atrás, con un leve tinte y sin dejar ver las aristas de atrás. */}
        <MeshTransmissionMaterial
          samples={movil ? 4 : 8}
          resolution={movil ? 384 : 768}
          transmission={0.9}
          thickness={1.5}
          roughness={0.07}
          ior={1.5}
          chromaticAberration={0.05}
          anisotropicBlur={0.08}
          distortion={0.06}
          distortionScale={0.3}
          temporalDistortion={0}
          clearcoat={1}
          clearcoatRoughness={0.02}
          color="#edf4f8"
          attenuationColor="#cfe3ef"
          attenuationDistance={1.6}
        />
      </mesh>
      {/* Aristas finas para que el vidrio se lea sobre el fondo claro. */}
      <lineSegments>
        <edgesGeometry args={[geometry, 12]} />
        <lineBasicMaterial color="#c9dce7" transparent opacity={0.45} />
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

function AnimatedStage({ saltarIntro, onIntroComplete, rayos, activo, etiqueta }: { saltarIntro: boolean; onIntroComplete: () => void; rayos: RayoPrisma[]; activo: number | null; etiqueta?: React.RefObject<HTMLDivElement | null> }) {
  const group = useRef<THREE.Group>(null);
  const whiteBeam = useRef<THREE.Group>(null);
  const interior = useRef<THREE.Group>(null);
  const abanico = useRef<THREE.Group>(null);
  const proyectado = useMemo(() => new THREE.Vector3(), []);
  const elapsed = useRef(saltarIntro ? INTRO_SECONDS + 1 : 0);
  const notified = useRef(false);
  const posicion = useMemo(() => new THREE.Vector3(), []);
  const activoRef = useRef(activo);
  activoRef.current = activo;
  const brillo = useRef<number[]>(rayos.map(() => 0.8));

  // Abanico: todos los rayos nacen en el mismo punto de la cara de salida y se abren.
  // El primero de la lista (arriba en los botones) sale arriba.
  const fines = useMemo(() => rayos.map((_, i) => {
    const t = rayos.length > 1 ? i / (rayos.length - 1) : 0.5;
    const ang = THREE.MathUtils.degToRad(9 - t * 26); // de +9° a −17°
    return SALIDA.clone().add(new THREE.Vector3(Math.cos(ang) * LARGO_RAYO, Math.sin(ang) * LARGO_RAYO, (t - 0.5) * 0.25));
  }), [rayos]);

  useFrame((state, delta) => {
    elapsed.current += delta;
    const t = elapsed.current;
    const progress = THREE.MathUtils.clamp(t / INTRO_MOVE_SECONDS, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    if (t < INTRO_MOVE_SECONDS) {
      if (group.current) group.current.rotation.y = -0.22 + eased * 0.22;
      // De la vista cenital a la vista de tres cuartos, girando alrededor del prisma.
      // El giro termina en 0 justo al llegar a FINISH: así no hay salto al final.
      posicion.copy(START).lerp(FINISH, eased).applyAxisAngle(EJE_Y, (eased - 1) * 0.13);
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

    const opBlanca = THREE.MathUtils.clamp((t - 1.7) / 0.8, 0, 1);
    whiteBeam.current?.children.forEach((m, k) => {
      ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = opBlanca * (k === 0 ? 0.85 : 0.14);
    });
    const opInterior = THREE.MathUtils.clamp((t - 2.4) / 0.5, 0, 1);
    interior.current?.children.forEach((m, k) => {
      ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = opInterior * (k === 0 ? 0.55 : 0.12);
    });

    // Los rayos aparecen y el del servicio elegido se enciende; los demás bajan.
    const opColores = THREE.MathUtils.clamp((t - 2.8) / 1.0, 0, 1);
    const act = activoRef.current;
    abanico.current?.children.forEach((rayo, i) => {
      const meta = act == null ? 0.8 : i === act ? 1 : 0.28;
      brillo.current[i] += (meta - brillo.current[i]) * Math.min(1, delta * 6);
      const b = brillo.current[i] * opColores;
      rayo.children.forEach((m) => {
        const mesh = m as THREE.Mesh;
        const halo = mesh.name === 'halo';
        (mesh.material as THREE.MeshBasicMaterial).opacity = halo ? b * b * 0.22 : b;
        const grosor = halo ? 1 : 0.75 + brillo.current[i] * 0.5;
        mesh.scale.set(grosor, 1, grosor);
      });
    });
    // La etiqueta (HTML fuera del canvas) se apoya sobre el rayo encendido.
    const el = etiqueta?.current;
    if (el) {
      if (act != null && opColores > 0.9) {
        proyectado.copy(SALIDA).lerp(fines[act], 0.45).applyMatrix4(group.current!.matrixWorld).project(state.camera);
        const x = (proyectado.x * 0.5 + 0.5) * state.size.width;
        const y = (-proyectado.y * 0.5 + 0.5) * state.size.height;
        const xs = Math.min(x, state.size.width - el.offsetWidth / 2 - 12);
        el.style.transform = `translate(${xs}px, ${y}px) translate(-50%, -170%)`;
        el.style.opacity = '1';
      } else el.style.opacity = '0';
    }
  });

  return (
    <group ref={group}>
      <GlassPyramid />
      {/* Haz blanco que entra por la cara izquierda. */}
      <group ref={whiteBeam}>
        <Tramo desde={new THREE.Vector3(-4, 1.12, 0)} hasta={ENTRADA} radio={0.022} color="#ffffff" nombre="nucleo" />
        <Tramo desde={new THREE.Vector3(-4, 1.12, 0)} hasta={ENTRADA} radio={0.07} color="#ffffff" nombre="halo" />
      </group>
      {/* Dentro del vidrio: la luz cruza hasta la cara de salida. */}
      <group ref={interior}>
        <Tramo desde={ENTRADA} hasta={SALIDA} radio={0.02} color="#fff6dc" nombre="nucleo" />
        <Tramo desde={ENTRADA} hasta={SALIDA} radio={0.06} color="#ffffff" nombre="halo" />
      </group>
      {/* Un rayo por servicio, todos desde el mismo punto de salida. */}
      <group ref={abanico}>
        {rayos.map((r, i) => (
          <group key={r.nombre}>
            <Tramo desde={SALIDA} hasta={fines[i]} radio={0.02} color={r.color} nombre="nucleo" />
            <Tramo desde={SALIDA} hasta={fines[i]} radio={0.075} color={r.color} nombre="halo" />
          </group>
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

export default function PrismaScene({ onListo, rayos, activo, etiqueta }: { onListo?: () => void; rayos: RayoPrisma[]; activo: number | null; etiqueta?: React.RefObject<HTMLDivElement | null> }) {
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
        rayos={rayos}
        activo={activo}
        etiqueta={etiqueta}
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
