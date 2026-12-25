import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, Download, Gem, IndianRupee, Pencil, Plus, Ticket, Trash2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../components/Toast';
import { Button, ConfirmDialog, Dialog, Field, FormError, LoadError, PageLoader } from '../../components/ui';
import { api } from '../../lib/api';
import { formatDateRange, formatInr } from '../../lib/format';
import { useAction, useFetch, useTitle, useValues } from '../../lib/hooks';
import BookingList from '../../components/BookingList';
import NotFound from '../NotFound';
import Expenses from './Expenses';
import People from './People';
import Plan from './Plan';

const TABS = [['plan', 'Itinerary'], ['bookings', 'Bookings'], ['expenses', 'Expenses'], ['people', 'Travelers']];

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
        <Field label={t('Travelers')} error={save.fields.travelers}><input type="number" min="1" max="30" inputMode="numeric" {...bind('travelers')} /></Field>
        <Field label={t('Total budget (₹)')} optional error={save.fields.budgetInr}><input type="number" min="0" inputMode="numeric" {...bind('budgetInr')} /></Field>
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
  const [adding, setAdding] = useState(false);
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

  if (loading && !data) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (!data) return <div className="container-page py-16"><LoadError error={error} onRetry={reload} /></div>;
  const { trip } = data;
  const people = trip.travelers === 1 ? t('1 traveler') : t('{{n}} travelers', { n: trip.travelers });
  const gems = itinerary.days.reduce((n, d) => n + d.activities.filter((a) => a.type === 'hidden_gem').length, 0);
  const search = new URLSearchParams({ tripId: trip.id, destination: trip.destination?.name || '', start: itinerary.startDate, end: itinerary.endDate });
  return (
    <div className="container-page py-12">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{itinerary.tripTitle}</h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Calendar aria-hidden className="h-4 w-4" /> {formatDateRange(itinerary.startDate, itinerary.endDate)}</span>
            <span className="flex items-center gap-1.5"><Users aria-hidden className="h-4 w-4" /> {people}</span>
            {itinerary.estimatedBudget > 0 && <span className="flex items-center gap-1.5"><IndianRupee aria-hidden className="h-4 w-4" /> {t('{{amount}} estimated', { amount: formatInr(itinerary.estimatedBudget) })}</span>}
            {gems > 0 && <span className="flex items-center gap-1.5 text-sunset-600"><Gem aria-hidden className="h-4 w-4" /> {gems === 1 ? t('1 hidden gem') : t('{{n}} hidden gems', { n: gems })}</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/bookings/search?${search}`} className="btn-secondary !px-5"><Ticket aria-hidden className="h-4 w-4" /> {t('Book for this trip')}</Link>
          {itinerary.days.length > 0 && <Button className="!px-5" busy={pdf.busy} onClick={() => pdf.run()}>{!pdf.busy && <Download aria-hidden className="h-4 w-4" />}{t('Export PDF')}</Button>}
          <button type="button" className="icon-btn" aria-label={t('Edit trip')} onClick={() => setDialog('edit')}><Pencil aria-hidden className="h-4 w-4" /></button>
          <button type="button" className="icon-btn hover:text-rose-500" aria-label={t('Delete trip')} onClick={() => setDialog('delete')}><Trash2 aria-hidden className="h-4 w-4" /></button>
        </div>
      </div>

      <nav aria-label={t('Trip sections')} className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-current={tab === key ? 'page' : undefined}
            onClick={() => setParams(key === 'plan' ? {} : { tab: key }, { replace: true })}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium -outline-offset-2 transition ${tab === key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            {t(label)}
          </button>
        ))}
      </nav>

      {tab === 'plan' && <Plan itinerary={itinerary} onChanged={(next) => setChanged({ source: data, itinerary: next })} reload={reload} />}
      {tab === 'bookings' && (
        <>
          <div className="mb-6 flex justify-end"><Button onClick={() => setAdding(true)}><Plus aria-hidden className="h-4 w-4" /> {t('Save a booking')}</Button></div>
          <BookingList tripId={trip.id} adding={adding} setAdding={setAdding} />
        </>
      )}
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
