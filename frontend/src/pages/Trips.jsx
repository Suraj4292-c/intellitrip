import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Plus, Trash2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../components/Toast';
import TripForm from '../components/TripForm';
import { Button, ConfirmDialog, Dialog, Empty, LoadError, PageHeader, SkeletonGrid } from '../components/ui';
import { api } from '../lib/api';
import { formatDateRange, localDay, toDay } from '../lib/format';
import { useAction, useFetch, useTitle } from '../lib/hooks';
import { fadeUp } from '../lib/motion';

/** Where a trip stands today, from its dates. */
function statusOf(trip) {
  const today = localDay();
  if (toDay(trip.endDate) < today) return ['Completed', 'bg-violet-100 text-violet-700'];
  if (toDay(trip.startDate) <= today) return ['Ongoing', 'bg-emerald-100 text-emerald-700'];
  return ['Planned', 'bg-brand-100 text-brand-700'];
}

function TripCard({ trip, index, onDelete }) {
  const { t } = useTranslation();
  const { days, bookings, expenses } = trip._count;
  const [status, colours] = statusOf(trip);
  return (
    <motion.li {...fadeUp(index)} className="card relative p-5">
      <button type="button" onClick={() => onDelete(trip)} aria-label={t('Delete {{name}}', { name: trip.title })} className="icon-btn absolute right-2.5 top-2.5 z-10 hover:text-rose-500"><Trash2 aria-hidden className="h-4 w-4" /></button>
      <span className={`badge mb-3 ${colours}`}>{t(status)}</span>
      <h2 className="mb-1 font-display text-lg font-bold hover:text-brand-700"><Link to={`/trips/${trip.id}`} className="after:absolute after:inset-0 after:rounded-2xl">{trip.title}</Link></h2>
      <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-500"><MapPin aria-hidden className="h-3.5 w-3.5" /> {trip.destination?.name || trip.destinationName || t('Custom destination')}</p>
      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><Calendar aria-hidden className="h-3.5 w-3.5" /> {formatDateRange(trip.startDate, trip.endDate)}</span>
        <span className="flex items-center gap-1"><Users aria-hidden className="h-3.5 w-3.5" /> <span className="sr-only">{t('Travelers')}</span>{trip.travelers}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>{days === 1 ? t('1 day planned') : t('{{n}} days planned', { n: days })}</span>
        <span>{bookings === 1 ? t('1 booking') : t('{{n}} bookings', { n: bookings })}</span>
        <span>{expenses === 1 ? t('1 expense') : t('{{n}} expenses', { n: expenses })}</span>
      </div>
    </motion.li>
  );
}

export default function Trips() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const { data, error, loading, reload } = useFetch('/trips');
  const remove = useAction(async () => {
    await api.delete(`/trips/${deleting.id}`);
    setDeleting(null);
    toast('Trip deleted');
    reload();
  });
  useTitle(t('My Trips'));

  return (
    <div className="container-page py-12">
      <PageHeader
        title={t('My Trips')}
        action={(
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setCreating(true)}>{t('Start an empty trip')}</Button>
            <Link to="/planner" className="btn-primary"><Plus aria-hidden className="h-4 w-4" /> {t('Plan a New Trip')}</Link>
          </div>
        )}
      >
        {t('All your planned and manually created trips in one place.')}
      </PageHeader>
      {loading && <SkeletonGrid count={6} />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data?.items.length === 0 && (
        <Empty icon={MapPin} title={t('No trips yet')} action={<Link to="/planner" className="btn-primary">{t('Plan My Trip')}</Link>}>
          {t('Start with the AI Planner to generate your first personalized itinerary.')}
        </Empty>
      )}
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.items.map((trip, i) => <TripCard key={trip.id} trip={trip} index={i} onDelete={setDeleting} />)}
      </ul>
      {creating && (
        <Dialog title={t('Start an empty trip')} onClose={() => setCreating(false)}>
          <TripForm onCreated={(trip) => navigate(`/trips/${trip.id}`)} />
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog title={t('Delete this trip?')} confirmLabel={t('Delete trip')} busy={remove.busy} error={remove.error} onConfirm={() => remove.run()} onClose={() => setDeleting(null)}>
          {t('Its plan and expenses are deleted for good. Your saved bookings are kept.')}
        </ConfirmDialog>
      )}
    </div>
  );
}
