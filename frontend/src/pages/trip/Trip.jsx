import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Download, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../components/Toast';
import { Button, ConfirmDialog, Dialog, Field, FormError, LoadError, Loading } from '../../components/ui';
import { api } from '../../lib/api';
import { formatDateRange, formatInr } from '../../lib/format';
import { useAction, useFetch, useTitle, useValues } from '../../lib/hooks';
import BookingList from '../../components/BookingList';
import NotFound from '../NotFound';
import Expenses from './Expenses';
import People from './People';
import Plan from './Plan';

const TABS = [['plan', 'Plan'], ['bookings', 'Bookings'], ['expenses', 'Expenses'], ['people', 'People']];

function EditTrip({ trip, onClose, onSaved }) {
  const { t } = useTranslation();
  const { values, bind } = useValues({ title: trip.title, travelers: String(trip.travelers), budgetInr: trip.budgetInr ?? '' });
  const save = useAction(async () => {
    await api.put(`/trips/${trip.id}`, { title: values.title, travelers: Number(values.travelers), budgetInr: values.budgetInr === '' ? null : Number(values.budgetInr) });
    onSaved();
    onClose();
  });
  return (
    <Dialog title={t('Edit trip')} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
        <Field label={t('Trip name')} error={save.fields.title}><input {...bind('title')} maxLength={120} /></Field>
        <Field label={t('Travellers')} error={save.fields.travelers}><input type="number" min="1" max="30" inputMode="numeric" {...bind('travelers')} /></Field>
        <Field label={t('Total budget in ₹')} optional error={save.fields.budgetInr}><input type="number" min="0" inputMode="numeric" {...bind('budgetInr')} /></Field>
        <FormError error={save.error} shown={['title', 'travelers', 'budgetInr']} />
        <Button type="submit" busy={save.busy}>{t('Save changes')}</Button>
      </form>
    </Dialog>
  );
}

export default function Trip() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [dialog, setDialog] = useState(null);
  const [changed, setChanged] = useState(null);
  const { data: loaded, error, loading, reload } = useFetch(`/trips/${id}`);
  // The last good copy stays on screen while a fresh one loads.
  const [shown, setShown] = useState(null);
  if (loaded && loaded !== shown) setShown(loaded);
  const data = shown?.trip.id === id ? shown : null;

  const tab = TABS.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'plan';
  const itinerary = changed?.source === data ? changed?.itinerary : data?.itinerary;
  useTitle(itinerary?.tripTitle);

  const pdf = useAction(() => api.download(`/trips/${id}/export/pdf`, 'itinerary.pdf').catch((err) => toast(err.message, { error: true })));
  const remove = useAction(async () => {
    await api.delete(`/trips/${id}`);
    toast('Trip deleted');
    navigate('/trips', { replace: true });
  });

  if (loading && !data) return <div className="page"><Loading /></div>;
  if (error?.status === 404) return <NotFound />;
  if (!data) return <div className="page"><LoadError error={error} onRetry={reload} /></div>;
  const { trip } = data;
  const people = trip.travelers === 1 ? t('1 traveller') : t('{{n}} travellers', { n: trip.travelers });
  return (
    <div className="page">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1>{itinerary.tripTitle}</h1>
          <p className="mt-1 text-muted">{formatDateRange(itinerary.startDate, itinerary.endDate)}, {people}</p>
          {itinerary.estimatedBudget > 0 && <p className="mt-1 font-semibold">{t('Estimated cost for everyone: {{amount}}', { amount: formatInr(itinerary.estimatedBudget) })}</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          {itinerary.days.length > 0 && <Button variant="plain" busy={pdf.busy} onClick={() => pdf.run()}>{!pdf.busy && <Download aria-hidden className="h-5 w-5" />}{t('Download PDF')}</Button>}
          <button type="button" className="btn-icon border border-ink/30" aria-label={t('Edit trip')} onClick={() => setDialog('edit')}><Pencil aria-hidden className="h-5 w-5" /></button>
          <button type="button" className="btn-icon border border-ink/30 hover:text-danger" aria-label={t('Delete trip')} onClick={() => setDialog('delete')}><Trash2 aria-hidden className="h-5 w-5" /></button>
        </div>
      </div>

      <nav aria-label={t('Trip sections')} className="mb-8 mt-6 flex overflow-x-auto border-b border-line">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-current={tab === key ? 'page' : undefined}
            onClick={() => setParams(key === 'plan' ? {} : { tab: key }, { replace: true })}
            className={`-mb-px min-h-[48px] whitespace-nowrap border-b-4 px-4 font-semibold -outline-offset-2 ${tab === key ? 'border-highway' : 'border-transparent text-muted hover:text-ink'}`}
          >
            {t(label)}
          </button>
        ))}
      </nav>

      {tab === 'plan' && <Plan itinerary={itinerary} onChanged={(next) => setChanged({ source: data, itinerary: next })} reload={reload} />}
      {tab === 'bookings' && <BookingList tripId={trip.id} />}
      {tab === 'expenses' && <Expenses trip={trip} />}
      {tab === 'people' && <People trip={trip} reload={reload} />}

      {dialog === 'edit' && <EditTrip trip={trip} onClose={() => setDialog(null)} onSaved={reload} />}
      {dialog === 'delete' && (
        <ConfirmDialog title={t('Delete this trip?')} confirmLabel={t('Delete trip')} busy={remove.busy} error={remove.error} onConfirm={() => remove.run()} onClose={() => setDialog(null)}>
          {t('Its plan and expenses are deleted for good. Your saved bookings are kept.')}
        </ConfirmDialog>
      )}
    </div>
  );
}
