import { useRef, useState } from 'react';
import { evento } from '../lib/analytics';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  CheckCircle2,
  Loader2,
  ScanSearch,
  UserRound,
} from 'lucide-react';
import WebEnTresDias from './tecnologia/WebEnTresDias';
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

/** Cómo trabaja el asistente: lo que da confianza a un dueño de negocio. */
const PRINCIPIOS = [
  { icon: Bot, titulo: 'Conoce tu negocio', texto: 'Lo armamos con tus productos, precios, horarios y la forma en que hablás con tus clientes.' },
  { icon: UserRound, titulo: 'Vos decidís cuándo entra una persona', texto: 'Si no está seguro, te consulta o deriva la consulta a tu encargado antes de responder.' },
  { icon: CalendarCheck, titulo: 'Hace el seguimiento', texto: 'Le avisa al cliente cómo sigue su pedido y retoma los presupuestos que quedaron sin respuesta.' },
];

interface TecnologiaSectionProps {
  onConsultar: (contexto: string) => void;
}

/**
 * Destacados de Tecnología. Muestra en vez de prometer:
 *  1. Web en 3 días: un navegador que arma una web día por día.
 *  2. Soluciones a medida: un asistente que conoce el negocio y automatizaciones.
 *  3. Análisis gratis de una web existente: tarjeta compacta que se despliega.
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
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Destacados de Tecnología
        </p>
        <h2 className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-heading text-4xl font-bold text-primary sm:text-6xl">
          Tu web en
          <span className="relative inline-flex -rotate-2 items-baseline gap-2 rounded-2xl bg-gold px-4 py-1 text-primary-dark shadow-soft sm:px-5">
            3 días
            <span className="font-heading text-xs font-bold uppercase tracking-[0.14em] sm:text-sm">hábiles</span>
          </span>
        </h2>

        {/* 1 · Web en 3 días */}
        <motion.div {...aparecer} className="mt-10 grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="lg:pt-2">
            <h3 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
              ¿No tenés página web? Empezamos con una charla.
            </h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              Nos contás qué querés mostrar y nos pasás el contenido para tu web. Si te falta algo,
              te proponemos ideas: logo, fotos y textos. En 3 días hábiles recibís la primera versión
              y desde ahí la ajustamos juntos todas las veces que haga falta.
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

        {/* 2 · Soluciones a medida */}
        <motion.article
          {...aparecer}
          className="relative mt-20 overflow-hidden rounded-[2rem] bg-primary-dark px-6 py-12 text-white shadow-soft sm:px-10 lg:py-14"
        >
          <div className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-primary/40 blur-3xl" />
          <div className="relative mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Soluciones a medida</p>
            <h3 className="mt-3 font-heading text-2xl font-bold text-white sm:text-4xl">
              Un asistente que conoce tu negocio y trabaja con vos.
            </h3>
            <p className="mt-4 leading-relaxed text-white/75">
              No es un contestador automático. Entiende cada consulta, responde como lo harías vos,
              hace el seguimiento de tus clientes y, cuando hace falta una persona, te consulta a vos
              o se la pasa a tu encargado.
            </p>
          </div>
          <div className="relative mt-10">
            <SistemasPrisma onConsultar={() => onConsultar('Quiero automatizar esto en mi negocio: ')} />
          </div>
          <ul className="relative mt-10 grid gap-3 border-t border-white/10 pt-8 sm:grid-cols-3">
            {PRINCIPIOS.map(({ icon: Icon, titulo, texto }) => (
              <li key={titulo} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold" />
                <span>
                  <span className="block font-heading text-sm font-semibold text-white">{titulo}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-white/70">{texto}</span>
                </span>
              </li>
            ))}
          </ul>
        </motion.article>

        {/* 3 · Análisis de una web existente */}
        <AnalisisDesplegable />
      </div>
    </section>
  );
}

/**
 * Análisis gratis: arranca como una tarjeta compacta que llama la atención y se
 * despliega al pasar el mouse (con una pausa corta) o al tocarla. Una vez
 * abierta queda abierta, para no perder lo que se escribió en el formulario.
 */
function AnalisisDesplegable() {
  const [abierto, setAbierto] = useState(false);
  const espera = useRef<number | undefined>(undefined);
  const abrir = () => setAbierto(true);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ layout: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
      onMouseEnter={() => { if (!abierto && window.matchMedia('(pointer: fine)').matches) espera.current = window.setTimeout(abrir, 350); }}
      onMouseLeave={() => window.clearTimeout(espera.current)}
      className={`relative mx-auto mt-8 overflow-hidden border border-border bg-white shadow-soft ${abierto ? 'rounded-[2rem]' : 'max-w-3xl rounded-3xl sm:rounded-full'}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!abierto ? (
          <motion.button
            key="cerrado"
            type="button"
            onClick={abrir}
            aria-expanded={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="group flex w-full items-center gap-4 py-3 pr-3 pl-4 text-left sm:pl-5"
          >
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-dark text-gold">
              <ScanSearch size={20} strokeWidth={1.75} />
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-gold" />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-base font-bold text-ink sm:text-lg">¿Ya tenés web? Te la analizamos gratis.</span>
              <span className="block text-sm text-ink-soft">Informe en PDF con tu web renovada, en hasta 3 días hábiles.</span>
            </span>
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-primary-dark transition-transform group-hover:translate-x-0.5 sm:inline-flex">
              Analizar mi web <ArrowRight size={15} />
            </span>
            <ArrowRight size={18} className="shrink-0 text-primary sm:hidden" />
          </motion.button>
        ) : (
          <motion.div
            key="abierto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="grid lg:grid-cols-2"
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
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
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
