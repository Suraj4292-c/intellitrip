import { cloneElement, useEffect, useId, useRef } from 'react';
import { AlertTriangle, LoaderCircle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Milestone from './Milestone';

export function Button({ busy, variant = 'primary', className = '', children, ...props }) {
  return (
    <button type="button" className={`btn btn-${variant} ${className}`} disabled={busy || props.disabled} aria-busy={busy || undefined} {...props}>
      {busy && <LoaderCircle aria-hidden className="h-5 w-5 animate-spin" />}
      {children}
    </button>
  );
}

/** Label, hint and error around one input, wired up for screen readers. */
export function Field({ label, hint, error, optional, className = '', children }) {
  const { t } = useTranslation();
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> {t('(optional)')}</span>}
      </label>
      {cloneElement(children, { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, className: `input ${children.props.className || ''}` })}
      {hint && <p id={`${id}-hint`} className="mt-1 text-base text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-base font-medium text-danger">{t(error)}</p>}
    </div>
  );
}

/** Checkboxes or radio buttons that look like chips. `options` are [value, label] pairs. */
export function Choices({ legend, hint, options, value, onChange, multiple = false }) {
  const { t } = useTranslation();
  const name = useId();
  const isOn = (v) => (multiple ? value.includes(v) : value === v);
  const toggle = (v) => onChange(multiple ? (isOn(v) ? value.filter((x) => x !== v) : [...value, v]) : v);
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      {hint && <p className="-mt-1 mb-2 text-base text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className={`chip has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-highway ${isOn(v) ? 'chip-on' : ''}`}>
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
  return (
    <p role="alert" className="flex items-start gap-2 rounded-md bg-danger-light p-3 font-medium text-danger">
      <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
      {t(error.message)}
    </p>
  );
}

export function Dialog({ title, onClose, children }) {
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
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg p-0 text-ink backdrop:bg-ink/60"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId}>{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('Close')} className="btn-icon -mr-2 -mt-2">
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
      <p className="mb-5">{children}</p>
      <div className="mb-3 empty:hidden"><FormError error={error} /></div>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="plain" onClick={onClose}>{t('Cancel')}</Button>
        <Button variant="danger" busy={busy} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Dialog>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <Milestone number="0" unit="km" size="md" />
      <h2 className="mt-2">{title}</h2>
      {children && <p className="max-w-md text-muted">{children}</p>}
      {action}
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="panel flex flex-col items-start gap-3 p-5">
      <p className="font-semibold">{t(error.message)}</p>
      {onRetry && error.status !== 404 && <Button variant="plain" onClick={onRetry}>{t('Try again')}</Button>}
    </div>
  );
}

export function Loading({ rows = 3, className = 'h-28' }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">{t('Loading')}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`animate-pulse rounded-lg bg-ink/10 ${className}`} />
      ))}
    </div>
  );
}
