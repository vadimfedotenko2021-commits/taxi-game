import { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export type Toast = {
  id: number;
  kind: ToastKind;
  message: string;
};

type Props = {
  toast: Toast | null;
  onDone: () => void;
};

const config = {
  success: { icon: <CheckCircle2 size={18} />, ring: 'ring-emerald-400/40', text: 'text-emerald-200', bg: 'bg-emerald-500/15' },
  error:   { icon: <XCircle size={18} />,        ring: 'ring-rose-400/40',    text: 'text-rose-200',    bg: 'bg-rose-500/15' },
  warning: { icon: <AlertTriangle size={18} />,  ring: 'ring-amber-400/40',   text: 'text-amber-200',   bg: 'bg-amber-500/15' },
  info:    { icon: <Info size={18} />,            ring: 'ring-sky-400/40',     text: 'text-sky-200',     bg: 'bg-sky-500/15' },
};

export default function ToastView({ toast, onDone }: Props) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [toast, onDone]);

  if (!toast) return null;
  const c = config[toast.kind];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div
        className={`animate-pop pointer-events-auto flex max-w-sm items-start gap-2.5 rounded-2xl px-4 py-3 ring-1 ${c.ring} ${c.bg} backdrop-blur-md`}
      >
        <span className={c.text}>{c.icon}</span>
        <span className="text-sm font-medium text-slate-100">{toast.message}</span>
      </div>
    </div>
  );
}
