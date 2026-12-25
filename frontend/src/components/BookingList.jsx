import { useState } from 'react';
import { BedDouble, Car, Plane, Plus, Ticket, TrainFront, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import { formatDateRange, formatInr } from '../lib/format';
import { useAction, useFetch, useValues } from '../lib/hooks';
import { useToast } from './Toast';
import { Button, ConfirmDialog, Dialog, Empty, Field, FormError, LoadError, Loading } from './ui';

const KINDS = { FLIGHT: ['Flight', Plane], TRAIN: ['Train', TrainFront], HOTEL: ['Stay', BedDouble], CAB: ['Cab', Car], EXPERIENCE: ['Activity', Ticket] };

function AddBooking({ tripId, onAdded, onClose }) {
  const { t } = useTranslation();
  const toast = useToast();
  const trips = useFetch(tripId ? null : '/trips');
  const { values, bind } = useValues({ category: 'FLIGHT', title: '', provider: '', reference: '', amountInr: '', startDate: '', endDate: '', tripId: tripId || '' });
  const save = useAction(async () => {
    const filled = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ''));
    await api.post('/bookings', { title: '', ...filled, ...(filled.amountInr && { amountInr: Number(filled.amountInr) }) });
    toast('Booking saved');
    onAdded();
    onClose();
  });
  const f = save.fields;
  return (
    <Dialog title={t('Save a booking')} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('Kind')}>
            <select {...bind('category')}>{Object.entries(KINDS).map(([v, [label]]) => <option key={v} value={v}>{t(label)}</option>)}</select>
          </Field>
          <Field label={t('Name')} error={f.title}><input {...bind('title')} maxLength={120} placeholder={t('For example, Pune to Goa')} /></Field>
          <Field label={t('Booked with')} optional error={f.provider}><input {...bind('provider')} maxLength={120} /></Field>
          <Field label={t('PNR or booking number')} optional error={f.reference}><input {...bind('reference')} maxLength={120} /></Field>
          <Field label={t('Start date')} optional error={f.startDate}><input type="date" {...bind('startDate')} /></Field>
          <Field label={t('End date')} optional error={f.endDate}><input type="date" min={values.startDate} {...bind('endDate')} /></Field>
          <Field label={t('Amount in ₹')} optional error={f.amountInr}><input type="number" min="0" inputMode="numeric" {...bind('amountInr')} /></Field>
          {!tripId && (
            <Field label={t('Trip')} optional>
              <select {...bind('tripId')}>
                <option value="">{t('No trip')}</option>
                {trips.data?.items.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
              </select>
            </Field>
          )}
        </div>
        <FormError error={save.error} shown={Object.keys(values)} />
        <Button type="submit" busy={save.busy}>{t('Save booking')}</Button>
      </form>
    </Dialog>
  );
}

const STATUS = { CONFIRMED: ['Confirmed', 'bg-emerald-100 text-emerald-700'], CANCELLED: ['Cancelled', 'bg-slate-100 text-slate-600'] };

/** Saved bookings, for one trip or for all of them. `adding` is owned by the page that shows the button. */
export default function BookingList({ tripId, adding, setAdding }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [deleting, setDeleting] = useState(null);
  const { data, error, loading, reload } = useFetch('/bookings', { tripId });
  const remove = useAction(async () => {
    await api.delete(`/bookings/${deleting.id}`);
    setDeleting(null);
    reload();
  });
  const setStatus = async (booking, status) => {
    try {
      await api.patch(`/bookings/${booking.id}`, { status });
      reload();
    } catch (err) {
      toast(err.message, { error: true });
    }
  };

  return (
    <section>
      {loading && <Loading />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data?.items.length === 0 && (
        <Empty icon={Ticket} title={t('No bookings yet')} action={<Button onClick={() => setAdding(true)}><Plus aria-hidden className="h-4 w-4" /> {t('Save a booking')}</Button>}>
          {t('After you book a ticket or a stay, save its number here so it is easy to find on the way.')}
        </Empty>
      )}
      <ul className="space-y-4">
        {data?.items.map((b) => {
          const [kind, Icon] = KINDS[b.category];
          const cancelled = b.status === 'CANCELLED';
          const [status, colours] = STATUS[b.status] || STATUS.CONFIRMED;
          return (
            <li key={b.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon aria-hidden className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <h3 className="font-medium">{b.title}</h3>
                  <p className="text-xs text-slate-500">{[t(kind), b.provider, b.startDate && formatDateRange(b.startDate, b.endDate), !tripId && b.trip?.title].filter(Boolean).join(' · ')}</p>
                  {b.reference && <p className="mt-0.5 text-xs text-slate-500">{t('Number')}: <strong className="select-all font-semibold text-slate-800">{b.reference}</strong></p>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="sm:text-right">
                  {b.amountInr != null && <p className="font-display font-bold">{formatInr(b.amountInr)}</p>}
                  <span className={`badge mt-1 ${colours}`}>{t(status)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" className="px-2 py-2 text-xs font-medium text-brand-600 hover:underline" onClick={() => setStatus(b, cancelled ? 'CONFIRMED' : 'CANCELLED')}>{cancelled ? t('Undo cancel') : t('Mark cancelled')}</button>
                  <button type="button" className="icon-btn hover:text-rose-500" aria-label={t('Delete {{name}}', { name: b.title })} onClick={() => setDeleting(b)}><Trash2 aria-hidden className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {adding && <AddBooking tripId={tripId} onAdded={reload} onClose={() => setAdding(false)} />}
      {deleting && (
        <ConfirmDialog title={t('Delete this booking?')} confirmLabel={t('Delete booking')} busy={remove.busy} error={remove.error} onConfirm={() => remove.run()} onClose={() => setDeleting(null)}>
          {t('This removes it from IntelliTrip only. It does not cancel anything with the company you booked with.')}
        </ConfirmDialog>
      )}
    </section>
  );
}
