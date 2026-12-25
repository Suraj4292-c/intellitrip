import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ToastContext = createContext(null);
let nextId = 0;

export function ToastProvider({ children }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (message, { error = false } = {}) => {
      const id = (nextId += 1);
      setToasts((list) => [...list.slice(-2), { id, message, error }]);
      setTimeout(() => dismiss(id), error ? 8000 : 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
        <AnimatePresence>
          {toasts.map(({ id, message, error }) => (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border bg-white border-slate-200 p-4 shadow-card"
            >
              {error ? <AlertTriangle aria-hidden className="h-5 w-5 text-rose-500" /> : <CheckCircle2 aria-hidden className="h-5 w-5 text-emerald-500" />}
              <p className="flex-1 text-sm text-slate-800">{t(message)}</p>
              <button type="button" onClick={() => dismiss(id)} aria-label={t('Close')} className="text-slate-400 hover:text-slate-600">
                <X aria-hidden className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
