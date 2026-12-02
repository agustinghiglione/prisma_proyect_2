import { useEffect, useState } from 'react';
import { evento } from '../lib/analytics';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Lock, CheckCircle2, Loader2, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import {
  DIMENSIONES,
  DIMENSIONES_PARTE2,
  RECOMENDACIONES,
  COLOR_AREA,
  COMO_AYUDAMOS,
  QUE_INCLUYE_COMPLETO,
  nivelDe,
  nivelDePercent,
  ETIQUETA_NIVEL,
  PRECIO_DIAGNOSTICO_COMPLETO,
  type ResultadoDiagnostico,
  type ResultadoCompleto,
} from '../lib/diagnostico';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { SCROLL_PANEL, SCROLL_PANEL_STYLE } from '../lib/ui';
import AgendarModal from './AgendarModal';
import PrismaResultado from './PrismaResultado';
import LegalModal from './LegalModal';

type Paso =
  | 'preguntas'
  | 'contacto'
  | 'resultado'
  | 'contacto-pago'
  | 'pago'
  | 'preguntas-2'
  | 'informe-completo';

interface DiagnosticoFlowProps {
  onClose: () => void;
}

const formatoARS = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// El azul reconocible de Mercado Pago — para que se sienta la marca sin
// necesitar su logo (que tiene su propia licencia de uso).
const MP_AZUL = '#009EE3';

function BotonVolver({ onClick, texto = 'Pregunta anterior' }: { onClick: () => void; texto?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-5 flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
    >
      <ArrowLeft size={15} /> {texto}
    </button>
  );
}

const claseOpcion = (elegida: boolean) =>
  `rounded-2xl border px-5 py-4 text-left text-sm text-ink transition-colors hover:border-primary hover:bg-surface/40 ${
    elegida ? 'border-primary bg-surface/60 font-medium' : 'border-border bg-white'
  }`;

export default function DiagnosticoFlow({ onClose }: DiagnosticoFlowProps) {
  useEffect(() => { evento('diagnostico_abierto'); }, []);
  useBodyScrollLock();
  const [paso, setPaso] = useState<Paso>('preguntas');
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [respuestas, setRespuestas] = useState<number[]>([]);

  const [nombre, setNombre] = useState('');
  const [negocio, setNegocio] = useState('');
  const [email, setEmail] = useState('');
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [legalAbierto, setLegalAbierto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const [diagnosticoId, setDiagnosticoId] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoDiagnostico | null>(null);

  // Al pasar a pagar el mail ya está guardado desde la Parte 1 (arriba) —
  // esto solo deja corregirlo si hizo falta, y sumar la web (opcional).
  const [webUrl, setWebUrl] = useState('');

  const [qr, setQr] = useState<{ qrDataUrl: string; initPoint: string } | null>(null);
  const [pagado, setPagado] = useState(false);
  const [creandoPago, setCreandoPago] = useState(false);

  // Parte 2 — se desbloquea después de pagar
  const [preguntaActual2, setPreguntaActual2] = useState(0);
  const [respuestas2, setRespuestas2] = useState<number[]>([]);
  const [enviandoParte2, setEnviandoParte2] = useState(false);
  const [resultadoCompleto, setResultadoCompleto] = useState<ResultadoCompleto | null>(null);
  const [sintesis, setSintesis] = useState('');
  const [agendarAbierto, setAgendarAbierto] = useState(false);

  const elegirOpcion = (valor: number) => {
    // Se guarda en la posición de la pregunta: si volvió atrás y cambia la
    // respuesta, se reemplaza y el resto de lo que ya contestó se conserva.
    const nuevas = [...respuestas];
    nuevas[preguntaActual] = valor;
    setRespuestas(nuevas);
    if (preguntaActual + 1 < DIMENSIONES.length) {
      setPreguntaActual(preguntaActual + 1);
    } else {
      setPaso('contacto');
    }
  };

  const verResultado = async () => {
    if (!nombre.trim()) {
      setError('Necesitamos tu nombre para el informe.');
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError('Ingresá un email válido — ahí te mandamos este resultado.');
      return;
    }
    if (!aceptaTerminos) {
      setError('Tenés que aceptar los Términos y la Política de Privacidad para continuar.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const res = await fetch('/api/diagnostico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, negocio, email, aceptaTerminos, respuestas }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'No se pudo guardar el diagnóstico.');
      }
      const data = await res.json();
      setDiagnosticoId(data.id);
      setResultado(data.resultado);
      setPaso('resultado');
      evento('diagnostico_completado');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo falló al guardar tu diagnóstico. Probá de nuevo en un momento.');
    } finally {
      setEnviando(false);
    }
  };

  const pedirDiagnosticoCompleto = () => {
    evento('diagnostico_completo_interes');
    setPaso('contacto-pago');
  };

  const confirmarYPagar = async () => {
    if (!diagnosticoId) return;
    if (!EMAIL_RE.test(email)) {
      setError('Ingresá un email válido para recibir el diagnóstico completo.');
      return;
    }
    setCreandoPago(true);
    setError('');
    try {
      const res = await fetch(`/api/diagnostico/${diagnosticoId}/pagar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, webUrl: webUrl || undefined }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'No se pudo iniciar el pago.');
      }
      const data = await res.json();
      evento('diagnostico_completo_pago_iniciado');
      if (data.omitido) {
        // Modo de prueba (SKIP_PAYMENT=true): sin Mercado Pago, directo a la Parte 2.
        setPagado(true);
        setPaso('preguntas-2');
        return;
      }
      setQr(data);
      setPaso('pago');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos iniciar el pago. Probá de nuevo en un momento.');
    } finally {
      setCreandoPago(false);
    }
  };

  // Mientras se muestra el QR, se consulta cada 4s si el pago ya se confirmó.
  // Al confirmarse, se pasa directo a la Parte 2 (o al informe si ya estaba hecha).
  useEffect(() => {
    if (paso !== 'pago' || !diagnosticoId || pagado) return;
    const intervalo = setInterval(async () => {
      const res = await fetch(`/api/diagnostico/${diagnosticoId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.estado === 'pagado') {
        setPagado(true);
        if (data.parte2Completa) {
          setResultadoCompleto(data.resultadoCompleto);
          setSintesis(data.sintesis ?? '');
          setPaso('informe-completo');
        } else {
          setPaso('preguntas-2');
        }
      }
    }, 4000);
    return () => clearInterval(intervalo);
  }, [paso, diagnosticoId, pagado]);

  const elegirOpcion2 = (valor: number) => {
    const nuevas = [...respuestas2];
    nuevas[preguntaActual2] = valor;
    setRespuestas2(nuevas);
    if (preguntaActual2 + 1 < DIMENSIONES_PARTE2.length) {
      setPreguntaActual2(preguntaActual2 + 1);
    } else {
      enviarParte2(nuevas);
    }
  };

  const enviarParte2 = async (respuestasFinales: number[]) => {
    if (!diagnosticoId) return;
    setEnviandoParte2(true);
    setError('');
    try {
      const res = await fetch(`/api/diagnostico/${diagnosticoId}/parte-2`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ respuestas: respuestasFinales }),
      });
      if (!res.ok) throw new Error('No se pudo guardar la segunda parte.');
      const data = await res.json();
      setResultadoCompleto(data.resultadoCompleto);
      setSintesis(data.sintesis ?? '');
      setPaso('informe-completo');
    } catch {
      setError('Algo falló al guardar tus respuestas. Probá de nuevo en un momento.');
    } finally {
      setEnviandoParte2(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/60 px-4 py-8 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className={`relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-background p-8 shadow-soft sm:p-10 ${SCROLL_PANEL}`}
        style={SCROLL_PANEL_STYLE}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
        >
          <X size={18} />
        </button>

        <AnimatePresence mode="wait">
          {paso === 'preguntas' && (
            <motion.div key="preguntas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {preguntaActual > 0 && <BotonVolver onClick={() => setPreguntaActual(preguntaActual - 1)} />}
              {preguntaActual === 0 && (
                <p className="mb-5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  <Sparkles size={13} /> Nuevo: diagnóstico 100% online
                </p>
              )}
              <div className="mb-6 flex gap-1.5">
                {DIMENSIONES.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i <= preguntaActual ? '' : 'bg-surface'}`}
                    style={i <= preguntaActual ? { backgroundColor: COLOR_AREA[DIMENSIONES[i].nombre] } : undefined}
                  />
                ))}
              </div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLOR_AREA[DIMENSIONES[preguntaActual].nombre] }} />
                {DIMENSIONES[preguntaActual].nombre} · {preguntaActual + 1} de {DIMENSIONES.length}
              </p>
              <h3 className="mt-3 font-heading text-2xl font-bold text-ink">
                {DIMENSIONES[preguntaActual].pregunta}
              </h3>
              <div className="mt-7 flex flex-col gap-3">
                {DIMENSIONES[preguntaActual].opciones.map((op) => (
                  <button
                    key={op.texto}
                    onClick={() => elegirOpcion(op.valor)}
                    className={claseOpcion(respuestas[preguntaActual] === op.valor)}
                  >
                    {op.texto}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {paso === 'contacto' && (
            <motion.div key="contacto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <BotonVolver
                texto="Revisar mis respuestas"
                onClick={() => {
                  setError('');
                  setPreguntaActual(DIMENSIONES.length - 1);
                  setPaso('preguntas');
                }}
              />
              <h3 className="font-heading text-2xl font-bold text-ink">Ya casi está.</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Un último paso antes de ver tu resultado — también te lo mandamos a este mail.
              </p>
              <div className="mt-6 flex flex-col gap-4">
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
                />
                <input
                  value={negocio}
                  onChange={(e) => setNegocio(e.target.value)}
                  placeholder="Tu negocio (opcional)"
                  className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Tu email"
                  className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
                />
                <label className="flex items-start gap-2.5 text-xs text-ink-soft">
                  <input
                    type="checkbox"
                    checked={aceptaTerminos}
                    onChange={(e) => setAceptaTerminos(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>
                    Acepto los{' '}
                    <button
                      type="button"
                      onClick={() => setLegalAbierto(true)}
                      className="font-semibold text-primary underline underline-offset-2"
                    >
                      Términos y Condiciones y la Política de Privacidad
                    </button>
                    , y autorizo a Consultora Prisma a mandarme este diagnóstico y novedades por email.
                  </span>
                </label>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  onClick={verResultado}
                  disabled={enviando || !aceptaTerminos}
                  className="mt-2 flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {enviando ? <Loader2 size={16} className="animate-spin" /> : null}
                  Ver mi resultado
                </button>
              </div>
            </motion.div>
          )}

          {paso === 'resultado' && resultado && (
            <motion.div key="resultado" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Tu Diagnóstico Prisma®
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-ink">
                Nivel general de claridad: {ETIQUETA_NIVEL[nivelDePercent(resultado.overallPercent)]}
              </h3>
              <p className="mt-1 text-sm text-ink-soft">Así sale la luz de tu negocio, área por área.</p>

              <div className="mt-5">
                <PrismaResultado scores={resultado.scores} bloqueadas={['Capital Humano']} />
              </div>

              <div className="mt-5 flex flex-col gap-3">
                {resultado.fortalezas.length > 0 ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4">
                    <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green" />
                    <p className="text-sm text-ink">
                      En <strong>{resultado.fortalezas[0].dimension}</strong> estás bien encaminado.{' '}
                      {RECOMENDACIONES[resultado.fortalezas[0].dimension][nivelDe(resultado.fortalezas[0].valor)]}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4">
                    <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-primary" />
                    <p className="text-sm text-ink">
                      Tu punto de partida más fuerte hoy es <strong>{resultado.scores[0].dimension}</strong>,
                      aunque todavía tiene camino por recorrer.
                    </p>
                  </div>
                )}

                {resultado.oportunidades.length > 0 ? (
                  resultado.oportunidades.slice(0, 2).map((o) => (
                    <div key={o.dimension} className="flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/10 p-4">
                      <Lock size={18} className="mt-0.5 shrink-0 text-primary-dark" />
                      <p className="text-sm text-ink-soft">
                        Detectamos una oportunidad en <strong className="text-ink">{o.dimension}</strong> que
                        podría estar costándote más de lo que pensás.
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-3 rounded-2xl border border-green/30 bg-green/10 p-4">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green" />
                    <p className="text-sm text-ink-soft">
                      Las áreas que medimos hoy están sólidas. El diagnóstico completo profundiza en cada
                      una y suma Capital Humano, para tener el panorama entero.
                    </p>
                  </div>
                )}
              </div>

              {/* El mail ya salió solo, apenas se calculó este resultado — esto es una confirmación, no una acción. */}
              <div className="mt-5 flex w-full items-center gap-2 rounded-2xl border border-green/30 bg-green/10 p-4">
                <Mail size={18} className="shrink-0 text-green" />
                <span className="text-sm text-ink-soft">
                  <span className="font-semibold text-ink">Ya te mandamos este resultado</span> a {email}.
                </span>
              </div>

              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

              {/* Qué incluye el diagnóstico completo — para que sepa qué está comprando */}
              <div className="mt-6 rounded-2xl border border-primary/15 bg-primary/5 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Qué incluye el diagnóstico completo
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {QUE_INCLUYE_COMPLETO.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-ink-soft">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={pedirDiagnosticoCompleto}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-4 text-sm font-semibold text-primary-dark shadow-soft transition-transform hover:-translate-y-0.5"
              >
                Ver mi diagnóstico completo — {formatoARS.format(PRECIO_DIAGNOSTICO_COMPLETO)}
                <ArrowRight size={16} />
              </button>
              <p className="mt-3 text-center text-xs text-ink-soft">
                Sé de los primeros en probar el diagnóstico completo.
              </p>
            </motion.div>
          )}

          {paso === 'contacto-pago' && (
            <motion.div key="contacto-pago" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button
                onClick={() => {
                  setError('');
                  setPaso('resultado');
                }}
                className="mb-5 flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-primary"
              >
                <ArrowLeft size={15} /> Volver a mi resultado
              </button>
              <h3 className="font-heading text-2xl font-bold text-ink">Tu diagnóstico completo</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Después de pagar vas a responder algunas preguntas más y vas a poder dejarnos el link de tu web.
              </p>
              <div className="mt-6 flex flex-col gap-4">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Tu email"
                  className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
                />
                <input
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  placeholder="El link de tu web (opcional)"
                  className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
                />
                {webUrl.trim() && (
                  <p className="-mt-2 text-xs leading-relaxed text-ink-soft">
                    El análisis de tu web te llega aparte, en un PDF con imágenes de tu nueva web y el
                    presupuesto, en hasta 3 días hábiles.
                  </p>
                )}
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  onClick={confirmarYPagar}
                  disabled={creandoPago}
                  className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-primary-dark shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {creandoPago ? <Loader2 size={16} className="animate-spin" /> : null}
                  Continuar al pago — {formatoARS.format(PRECIO_DIAGNOSTICO_COMPLETO)}
                </button>
              </div>
            </motion.div>
          )}

          {paso === 'pago' && qr && (
            <motion.div key="pago" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <h3 className="font-heading text-2xl font-bold text-ink">Escaneá para pagar</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Con la cámara de tu celular, o tocá el botón si ya estás en tu celu.
              </p>
              <div className="mt-6 flex justify-center">
                <img src={qr.qrDataUrl} alt="Código QR para pagar con Mercado Pago" className="h-56 w-56 rounded-2xl border border-border" />
              </div>
              <a
                href={qr.initPoint}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-soft transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: MP_AZUL }}
              >
                Pagar con Mercado Pago <ArrowRight size={16} />
              </a>
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs" style={{ color: MP_AZUL }}>
                <ShieldCheck size={14} /> Pago procesado de forma segura por Mercado Pago
              </p>
              <p className="mt-5 flex items-center justify-center gap-2 text-xs text-ink-soft">
                <Loader2 size={14} className="animate-spin" /> Esperando la confirmación del pago…
              </p>
            </motion.div>
          )}

          {paso === 'preguntas-2' && (
            <motion.div key="preguntas-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {preguntaActual2 > 0 && !enviandoParte2 && <BotonVolver onClick={() => setPreguntaActual2(preguntaActual2 - 1)} />}
              <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-green">
                <CheckCircle2 size={14} /> Pago confirmado
              </p>
              <div className="mb-6 mt-4 flex gap-1.5">
                {DIMENSIONES_PARTE2.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i <= preguntaActual2 ? 'bg-gold' : 'bg-surface'}`}
                  />
                ))}
              </div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLOR_AREA[DIMENSIONES_PARTE2[preguntaActual2].nombre] }} />
                {DIMENSIONES_PARTE2[preguntaActual2].nombre} · {preguntaActual2 + 1} de {DIMENSIONES_PARTE2.length}
              </p>
              <h3 className="mt-3 font-heading text-2xl font-bold text-ink">
                {DIMENSIONES_PARTE2[preguntaActual2].pregunta}
              </h3>
              <div className="mt-7 flex flex-col gap-3">
                {enviandoParte2 ? (
                  <p className="flex items-center justify-center gap-2 py-6 text-sm text-ink-soft">
                    <Loader2 size={16} className="animate-spin" /> Armando tu diagnóstico completo…
                  </p>
                ) : (
                  DIMENSIONES_PARTE2[preguntaActual2].opciones.map((op) => (
                    <button
                      key={op.texto}
                      onClick={() => elegirOpcion2(op.valor)}
                      className={claseOpcion(respuestas2[preguntaActual2] === op.valor)}
                    >
                      {op.texto}
                    </button>
                  ))
                )}
              </div>
              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            </motion.div>
          )}

          {paso === 'informe-completo' && resultadoCompleto && (
            <motion.div key="informe-completo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Tu Diagnóstico Prisma® completo
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-ink">
                Nivel general de claridad: {ETIQUETA_NIVEL[nivelDePercent(resultadoCompleto.overallPercent)]}
              </h3>

              <div className="mt-5">
                <PrismaResultado scores={resultadoCompleto.todos} />
              </div>

              <div className="mt-5 flex flex-col gap-3">
                {[...resultadoCompleto.todos].sort((x, y) => x.valor - y.valor).map((s) => {
                  const nivel = nivelDe(s.valor);
                  return (
                    <div key={s.dimension} className="rounded-xl border border-border bg-white p-4" style={{ borderLeft: `5px solid ${COLOR_AREA[s.dimension]}` }}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-heading font-semibold text-ink">{s.dimension}</span>
                        <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-primary">{ETIQUETA_NIVEL[nivel]}</span>
                      </div>
                      <p className="mt-2 text-sm text-ink-soft">{RECOMENDACIONES[s.dimension]?.[nivel]}</p>
                      {nivel !== 'alto' && (
                        <p className="mt-2 text-sm text-ink">
                          <strong>Cómo te ayudamos:</strong> {COMO_AYUDAMOS[s.dimension]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {sintesis && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-5">
                  <Sparkles size={18} className="mt-0.5 shrink-0 text-primary" />
                  <p className="text-sm leading-relaxed text-ink">{sintesis}</p>
                </div>
              )}

              <div className="mt-7 rounded-2xl border border-gold/40 bg-gold/10 p-6 text-center">
                <p className="text-sm text-ink">
                  Ya te mandamos este informe a tu mail. El siguiente paso es una conversación con
                  nuestro equipo para ver cómo lo llevamos a la práctica.
                </p>
                <button
                  onClick={() => setAgendarAbierto(true)}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-soft transition-transform hover:-translate-y-0.5"
                >
                  Agendar mi primera conversación <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {agendarAbierto && (
        <AgendarModal
          onClose={() => setAgendarAbierto(false)}
          nombreInicial={nombre}
          emailInicial={email}
          hizoDiagnosticoInicial="si"
        />
      )}
      {legalAbierto && <LegalModal onClose={() => setLegalAbierto(false)} />}
    </div>
  );
}
