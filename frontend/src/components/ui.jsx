import { cloneElement, useEffect, useId, useRef } from 'react';
import { AlertTriangle, Compass, LoaderCircle, RotateCw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Written out in full so that Tailwind keeps these classes.
const VARIANTS = { primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost', sunset: 'btn-sunset', danger: 'btn-danger' };

export function Button({ busy, variant = 'primary', className = '', children, ...props }) {
  return (
    <button type="button" className={`${VARIANTS[variant]} ${className}`} {...props} disabled={busy || props.disabled} aria-busy={busy || undefined}>
      {busy && <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Label, hint and error around one input, wired up for screen readers. */
export function Field({ label, icon: Icon, hint, error, optional, className = '', children }) {
  const { t } = useTranslation();
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {Icon && <Icon aria-hidden className="mr-1 inline h-3.5 w-3.5" />}
        {label}
        {optional && <span className="font-normal text-slate-500"> {t('(optional)')}</span>}
      </label>
      {cloneElement(children, { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, className: `input ${children.props.className || ''}` })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-rose-600">{t(error)}</p>}
    </div>
  );
}

/** Checkboxes or radio buttons that look like pills. `options` are [value, label] pairs. */
export function Choices({ legend, options, value, onChange, multiple = false }) {
  const { t } = useTranslation();
  const name = useId();
  const isOn = (v) => (multiple ? value.includes(v) : value === v);
  const toggle = (v) => onChange(multiple ? (isOn(v) ? value.filter((x) => x !== v) : [...value, v]) : v);
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className={`pill has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500 ${isOn(v) ? 'pill-on' : ''}`}>
            <input type={multiple ? 'checkbox' : 'radio'} name={name} className="sr-only" checked={isOn(v)} onChange={() => toggle(v)} />
            {t(label)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The problem with a form, unless every problem is already shown beside its field. */
export function FormError({ error, shown = [] }) {
  const { t } = useTranslation();
  if (!error) return null;
  const fields = Object.keys(error.fields || {});
  if (fields.length && fields.every((f) => shown.includes(f))) return null;
  return <p role="alert" className="rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{t(error.message)}</p>;
}

export function Dialog({ title, eyebrow, onClose, children }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-lg animate-fade-up rounded-2xl border border-slate-100 p-0 text-slate-900 shadow-card backdrop:bg-slate-900/50"
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {eyebrow && <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{eyebrow}</p>}
            <h2 id={titleId} className="font-display text-lg font-bold">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label={t('Close')} className="icon-btn -mr-2 -mt-2">
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({ title, children, confirmLabel, busy, error, onConfirm, onClose }) {
  const { t } = useTranslation();
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="mb-5 text-sm text-slate-600">{children}</p>
      <div className="mb-3 empty:hidden"><FormError error={error} /></div>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>{t('Cancel')}</Button>
        <Button variant="danger" busy={busy} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Dialog>
  );
}

export function PageHeader({ title, children, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {children && <p className="mt-1 text-slate-500">{children}</p>}
      </div>
      {action}
    </div>
  );
}

/** The rounded blue square that carries an icon. */
export function IconBadge({ icon: Icon, className = 'h-12 w-12' }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-glow ${className}`}>
      <Icon aria-hidden className="h-1/2 w-1/2" />
    </span>
  );
}

export function Empty({ icon: Icon = Compass, title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center">
      <Icon aria-hidden className="mb-4 h-10 w-10 text-slate-300" />
      <h2 className="text-base font-semibold text-slate-700">{title}</h2>
      {children && <p className="mt-1.5 max-w-sm text-sm text-slate-500">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="flex flex-col items-center justify-center rounded-2xl border border-rose-100 bg-rose-50/60 px-6 py-14 text-center">
      <AlertTriangle aria-hidden className="mb-3 h-9 w-9 text-rose-400" />
      <p className="max-w-sm text-sm text-rose-700">{t(error.message)}</p>
      {onRetry && error.status !== 404 && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}><RotateCw aria-hidden className="h-4 w-4" /> {t('Try again')}</Button>
      )}
    </div>
  );
}

export function PageLoader() {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3">
      <Compass aria-hidden className="h-9 w-9 animate-spin text-brand-500" />
      <p className="text-sm text-slate-500">{t('Loading IntelliTrip...')}</p>
    </div>
  );
}

export function Loading({ rows = 3, className = 'h-24' }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">{t('Loading')}</span>
      {Array.from({ length: rows }, (_, i) => <div key={i} className={`skeleton rounded-2xl ${className}`} />)}
    </div>
  );
}

/** Placeholder cards in the grid that the real cards will fill. */
export function SkeletonGrid({ count = 6 }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">{t('Loading')}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="skeleton h-44 w-full rounded-none" />
          <div className="space-y-2 p-4">
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
            <div className="skeleton h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
