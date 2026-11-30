import { useState } from 'react';
import { evento } from '../lib/analytics';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  CheckCircle2,
  Loader2,
  ScanSearch,
  Workflow,
} from 'lucide-react';
import WebEnTresDias from './tecnologia/WebEnTresDias';
import MuestrarioDisenos from './tecnologia/MuestrarioDisenos';
import SistemasPrisma from './tecnologia/SistemasPrisma';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INCLUYE_WEB = [
  'Diseño a medida, con tu marca',
  'Pensada para verse bien en el celular',
  'Botón de WhatsApp y formulario de contacto',
  'Hosting incluido en nuestro servidor',
];

/** Opciones de dominio para la web nueva. */
const DOMINIOS = [
  { ejemplo: 'tunegocio.consultoraprisma.digital', detalle: 'Incluido con la web' },
  { ejemplo: 'tunegocio.com', detalle: 'Tu dominio propio, en combo con la web' },
];

/** Lo que recibe por mail quien pide el análisis de su web. */
const INFORME = [
  'Los 5 puntos de tu web que hoy te hacen perder clientes, explicados sin tecnicismos',
  'Cómo resolvemos cada uno',
  'Imágenes de tu web renovada en la compu y en el celular, con tu logo y tus colores',
  'El presupuesto de la nueva versión',
];

/** Sistemas que Prisma ya usa en su propio trabajo: prueba de que funcionan. */
const PROPIOS = [
  { icon: Bot, texto: 'Un panel que detecta cuando un cliente responde y le manda el link para agendar.' },
  { icon: CalendarCheck, texto: 'Una agenda que confirma cada reunión y manda recordatorios sola.' },
  { icon: Workflow, texto: 'La publicación de nuestras redes, que sale de una carpeta a Instagram y Facebook.' },
];

interface TecnologiaSectionProps {
  onConsultar: (contexto: string) => void;
}

/**
 * Destacados de Tecnología. Muestra en vez de prometer:
 *  1. Web en 3 días: un navegador que arma una web día por día.
 *  2. Muestrario de diseños por rubro (marcas ficticias, aclarado en pantalla).
 *  3. Sistemas Prisma: automatizaciones a medida, con los sistemas que ya usamos.
 *  4. Análisis gratis de una web existente (formulario).
 */
export default function TecnologiaSection({ onConsultar }: TecnologiaSectionProps) {
  const aparecer = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  };

  return (
    <section id="tecnologia" className="bg-sand px-6 pt-4 pb-24 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Destacados de Tecnología
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-primary sm:text-5xl sm:leading-[1.05]">
            Tu web en 3 días.<br />
            <span className="text-ink-soft">Tus tareas, en piloto automático.</span>
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-ink-soft">
            Preferimos mostrarte cómo trabajamos antes que prometerlo. Mirá cómo se arma una web y
            cómo se conectan los sistemas que hacen el trabajo repetitivo por vos.
          </p>
        </div>

        {/* 1 · Web en 3 días */}
        <motion.div {...aparecer} className="mt-12 grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <span className="inline-flex items-baseline gap-1.5 rounded-2xl bg-gold px-4 py-2 font-heading text-primary-dark shadow-soft">
              <span className="text-3xl font-extrabold leading-none">3</span>
              <span className="text-sm font-bold">días hábiles</span>
            </span>
            <h3 className="mt-5 font-heading text-2xl font-bold text-ink sm:text-3xl">
              ¿No tenés página web? Te la hacemos en 3 días.
            </h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              Después de la primera conversación nos pasás lo que tengas (logo, fotos, textos) y en
              3 días hábiles recibís la primera versión. Desde ahí la ajustamos con vos todas las
              veces que haga falta.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {INCLUYE_WEB.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-ink">
                  <Check size={15} strokeWidth={2.5} className="mt-0.5 shrink-0 text-green" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-2">
              {DOMINIOS.map(({ ejemplo, detalle }) => (
                <p key={ejemplo} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl border border-border bg-white/70 px-4 py-3">
                  <span className="break-all font-heading text-sm font-semibold text-ink">{ejemplo}</span>
                  <span className="text-xs text-ink-soft">{detalle}</span>
                </p>
              ))}
            </div>
            <button
              onClick={() => onConsultar('Quiero una página web para mi negocio: ')}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              Quiero mi página web <ArrowRight size={16} />
            </button>
          </div>
          <WebEnTresDias />
        </motion.div>

        {/* 2 · Muestrario por rubro */}
        <motion.div {...aparecer} className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h3 className="font-heading text-xl font-bold text-ink sm:text-2xl">Un diseño distinto para cada rubro</h3>
            <p className="text-xs text-ink-soft">Ejemplos con marcas ficticias. Tu web se hace con tu marca, tus fotos y tus colores.</p>
          </div>
          <div className="mt-6 -mx-6 lg:-mx-10">
            <MuestrarioDisenos />
          </div>
        </motion.div>

        {/* 3 · Sistemas Prisma */}
        <motion.article
          {...aparecer}
          className="relative mt-20 overflow-hidden rounded-[2rem] bg-primary-dark px-6 py-12 text-white shadow-soft sm:px-10 lg:py-14"
        >
          <div className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-primary/40 blur-3xl" />
          <div className="relative mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Soluciones a medida</p>
            <h3 className="mt-3 font-heading text-2xl font-bold text-white sm:text-4xl">
              Lo que se repite todos los días, que lo haga un sistema.
            </h3>
            <p className="mt-4 leading-relaxed text-white/75">
              No vendemos un programa armado: primero entendemos cómo funciona tu negocio y después
              conectamos lo que ya usás. Empezamos por la tarea que más tiempo te quita.
            </p>
          </div>
          <div className="relative mt-10">
            <SistemasPrisma onConsultar={() => onConsultar('Quiero automatizar esto en mi negocio: ')} />
          </div>
          <div className="relative mt-10 border-t border-white/10 pt-8">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
              Los usamos primero en Consultora Prisma
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {PROPIOS.map(({ icon: Icon, texto }) => (
                <li key={texto} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm leading-relaxed text-white/85">
                  <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold" />
                  {texto}
                </li>
              ))}
            </ul>
          </div>
        </motion.article>

        {/* 4 · Análisis de una web existente */}
        <motion.article
          {...aparecer}
          className="mt-8 grid overflow-hidden rounded-[2rem] border border-border bg-white shadow-soft lg:grid-cols-2"
        >
          <div className="p-7 sm:p-10">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ScanSearch size={20} strokeWidth={1.75} />
            </span>
            <h3 className="mt-5 font-heading text-2xl font-bold text-ink">¿Ya tenés web, pero no te convence?</h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              Analizamos tu web como la ve un cliente que llega por primera vez, en el celular y en la
              computadora. En hasta 3 días hábiles te llega por mail el informe en PDF. Sin costo.
            </p>
            <ul className="mt-5 grid gap-2">
              {INFORME.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-ink">
                  <Check size={15} strokeWidth={2.5} className="mt-0.5 shrink-0 text-green" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative flex flex-col justify-center bg-gradient-to-br from-primary-dark to-primary p-7 sm:p-10">
            <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-gold/15 blur-3xl" />
            <p className="relative font-heading text-lg font-bold text-white">Pegá el link de tu web</p>
            <div className="relative"><FormularioAnalisis /></div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

function FormularioAnalisis() {
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState('');
  const [sitio, setSitio] = useState(''); // campo trampa para bots
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return setError('Pegá el link de tu página.');
    if (!EMAIL_RE.test(email.trim())) return setError('Ingresá un email válido.');

    setEnviando(true);
    setError('');
    try {
      const res = await fetch('/api/auditoria-web', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, email, sitio }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'No pudimos enviar el pedido. Probá de nuevo.');
      setEnviado(true);
      evento('analisis_web_pedido');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos enviar el pedido. Probá de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
        <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-gold" />
        <p className="text-sm leading-relaxed text-white/90">
          ¡Listo! Recibimos tu web. En hasta 3 días hábiles te llega a{' '}
          <strong>{email.trim()}</strong> el informe en PDF, con las imágenes de tu nueva web y el
          presupuesto.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-6 grid gap-3" noValidate>
      <label className="sr-only" htmlFor="analisis-url">Link de tu página web</label>
      <input
        id="analisis-url"
        type="text"
        inputMode="url"
        autoComplete="url"
        placeholder="tunegocio.com.ar"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full rounded-xl border border-white/20 bg-white/95 px-4 py-3 text-sm text-ink placeholder:text-ink-soft/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="analisis-email">Tu email</label>
        <input
          id="analisis-email"
          type="email"
          autoComplete="email"
          placeholder="Tu email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full flex-1 rounded-xl border border-white/20 bg-white/95 px-4 py-3 text-sm text-ink placeholder:text-ink-soft/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
        />
        <button
          type="submit"
          disabled={enviando}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-primary-dark transition-transform hover:-translate-y-0.5 disabled:opacity-70"
        >
          {enviando ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
          Analizar mi web
        </button>
      </div>
      {/* Campo trampa: oculto para personas */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        value={sitio}
        onChange={(e) => setSitio(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {error && <p className="text-sm text-gold">{error}</p>}
      <p className="text-xs text-white/60">Usamos tu mail solo para mandarte el informe.</p>
    </form>
  );
}
