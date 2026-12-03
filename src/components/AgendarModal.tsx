import { useState } from 'react';
import { evento } from '../lib/analytics';
import { X, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { SCROLL_PANEL, SCROLL_PANEL_STYLE } from '../lib/ui';

interface AgendarModalProps {
  onClose: () => void;
  nombreInicial?: string;
  emailInicial?: string;
  hizoDiagnosticoInicial?: 'si' | 'no' | 'no_seguro' | '';
  /** Texto con el que arranca el campo de contexto (p. ej. el área elegida). */
  contextoInicial?: string;
  /** Momento del día ya elegido (manana | mediodia | tarde | cualquiera). */
  horarioInicial?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HIZO_DIAGNOSTICO = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'no_seguro', label: 'No estoy seguro' },
];

const HORARIOS = [
  { value: 'manana', label: 'Mañana' },
  { value: 'mediodia', label: 'Mediodía' },
  { value: 'tarde', label: 'Tarde' },
  { value: 'cualquiera', label: 'Cualquier horario' },
];

export default function AgendarModal({
  onClose,
  nombreInicial = '',
  emailInicial = '',
  hizoDiagnosticoInicial = '',
  contextoInicial = '',
  horarioInicial = '',
}: AgendarModalProps) {
  useBodyScrollLock();
  const [nombre, setNombre] = useState(nombreInicial);
  const [email, setEmail] = useState(emailInicial);
  const [telefono, setTelefono] = useState('');
  const [hizoDiagnostico, setHizoDiagnostico] = useState<string>(hizoDiagnosticoInicial);
  const [horario, setHorario] = useState(horarioInicial);
  const [contexto, setContexto] = useState(contextoInicial);

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);

  const enviar = async () => {
    if (!nombre.trim()) return setError('Falta tu nombre.');
    if (!EMAIL_RE.test(email)) return setError('Ingresá un email válido.');
    if (!horario) return setError('Elegí un horario que te quede mejor.');

    setEnviando(true);
    setError('');
    try {
      const res = await fetch('/api/agendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, telefono, hizoDiagnostico: hizoDiagnostico || 'no_indicado', horario, contexto }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'No se pudo enviar.');
      }
      setEnviado(true);
      evento('consulta_enviada', { hizoDiagnostico: hizoDiagnostico || 'no_indicado' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo falló. Probá de nuevo en un momento.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/60 px-4 py-8 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-background p-8 shadow-soft sm:p-10 ${SCROLL_PANEL}`}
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

        {!enviado ? (
          <>
            <h3 className="font-heading text-2xl font-bold text-ink">Agendemos una primera conversación</h3>
            <p className="mt-2 text-sm text-ink-soft">Sin costo, sin compromiso. Coordinamos por acá.</p>

            <div className="mt-6 flex flex-col gap-4">
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre"
                className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
              />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="Tu email"
                className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
              />
              <input
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Teléfono / WhatsApp (opcional)"
                className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
              />

              <div>
                <p className="mb-2 text-sm font-semibold text-ink">¿Ya completaste el Diagnóstico Prisma®? <span className="font-normal text-ink-soft">(opcional)</span></p>
                <div className="flex flex-wrap gap-2">
                  {HIZO_DIAGNOSTICO.map((op) => (
                    <button
                      key={op.value}
                      onClick={() => setHizoDiagnostico(op.value)}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                        hizoDiagnostico === op.value
                          ? 'border-primary bg-primary text-white'
                          : 'border-border bg-white text-ink hover:border-primary'
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-ink">¿Qué horarios te quedan mejor?</p>
                <div className="flex flex-wrap gap-2">
                  {HORARIOS.map((op) => (
                    <button
                      key={op.value}
                      onClick={() => setHorario(op.value)}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                        horario === op.value
                          ? 'border-primary bg-primary text-white'
                          : 'border-border bg-white text-ink hover:border-primary'
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={contexto}
                onChange={(e) => setContexto(e.target.value)}
                placeholder="Contanos brevemente en qué momento está tu negocio (opcional)"
                rows={3}
                className="resize-none rounded-xl border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
              />

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                onClick={enviar}
                disabled={enviando}
                className="mt-2 flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {enviando ? <Loader2 size={16} className="animate-spin" /> : null}
                Enviar <ArrowRight size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 size={40} className="text-green" />
            <h3 className="mt-4 font-heading text-2xl font-bold text-ink">¡Listo!</h3>
            <p className="mt-2 max-w-sm text-sm text-ink-soft">
              Recibimos tu pedido. Te vamos a escribir a {email} para coordinar el horario.
            </p>
            <button
              onClick={onClose}
              className="mt-6 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
