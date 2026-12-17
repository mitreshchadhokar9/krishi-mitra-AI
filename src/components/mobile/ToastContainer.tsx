import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../../types/krishi';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-1.5rem)] max-w-md space-y-2 pointer-events-none"
      role="region"
      aria-live="polite"
      aria-label="Status notifications"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
            ? AlertCircle
            : toast.type === 'warning'
            ? AlertTriangle
            : Info;

        const styleClass =
          toast.type === 'success'
            ? 'bg-[#E3F1E8] border-[#19733D]/40 text-[#14291B]'
            : toast.type === 'error'
            ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            : toast.type === 'warning'
            ? 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]'
            : 'bg-[#E7EDE0] border-[#CFD9C4] text-[#14291B]';

        const iconColor =
          toast.type === 'success'
            ? 'text-[#19733D]'
            : toast.type === 'error'
            ? 'text-[#DC2626]'
            : toast.type === 'warning'
            ? 'text-[#D97706]'
            : 'text-[#19733D]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-2xl border shadow-lg text-xs font-medium transition-all ${styleClass}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
            <p className="flex-1 leading-relaxed">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss"
              className="w-6 h-6 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
