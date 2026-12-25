import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((message, type) => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-2), { id, message, type }]);
    setTimeout(() => dismiss(id), type === 'error' ? 6500 : 3500);
  }, [dismiss]);
  const value = useMemo(() => ({ success: (m) => show(m, 'success'), error: (m) => show(m, 'error') }), [show]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end" role="status" aria-live="polite">
        {toasts.map(({ id, message, type }) => (
          <div key={id} className="pointer-events-auto flex w-full animate-toast max-w-sm items-start gap-3 rounded-xl bg-navy px-4 py-3 text-sm text-white shadow-lift">
            {type === 'error' ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-red-400" /> : <CircleCheck className="mt-0.5 size-4 shrink-0 text-green-400" />}
            <span className="flex-1">{message}</span>
            <button type="button" onClick={() => dismiss(id)} aria-label="Dismiss" className="text-slate-400 hover:text-white"><X className="size-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
