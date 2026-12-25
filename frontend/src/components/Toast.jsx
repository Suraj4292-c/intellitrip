import { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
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
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-[60] flex flex-col items-center gap-2 md:bottom-6">
        {toasts.map(({ id, message, error }) => (
          <div key={id} className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-md bg-ink py-1 pl-4 pr-1 text-white shadow-lg">
            {error ? <AlertTriangle aria-hidden className="h-5 w-5 shrink-0 text-highway" /> : <Check aria-hidden className="h-5 w-5 shrink-0 text-highway" />}
            <p className="flex-1 py-2">{t(message)}</p>
            <button type="button" onClick={() => dismiss(id)} aria-label={t('Close')} className="btn-icon text-white/70 hover:bg-white/10 hover:text-white">
              <X aria-hidden className="h-5 w-5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
