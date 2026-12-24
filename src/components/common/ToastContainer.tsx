import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast, lang } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className={`fixed bottom-5 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none ${
        lang === 'ar' ? 'left-5' : 'right-5'
      }`}
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg text-sm font-medium animate-soft-reveal ${
            toast.type === 'success'
              ? 'bg-[#064E3B] border-[#064E3B] text-white'
              : toast.type === 'error'
              ? 'bg-red-700 border-red-800 text-white'
              : 'bg-[#0F172A] border-slate-700 text-white'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#10B981]" />}
          {toast.type === 'error' && <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-200" />}
          {toast.type === 'info' && <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#F59E0B]" />}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-white/70 hover:text-white shrink-0"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
