import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import { addDays, dayCount, formatDate, localDay, toDay } from '../lib/format';
import { useAction, useFetch } from '../lib/hooks';
import TripForm from './TripForm';
import { useToast } from './Toast';
import { Button, Dialog, Field, FormError, LoadError, Loading } from './ui';

export default function AddToTrip({ place, destinationId, onClose }) {
  const { t } = useTranslation();
  const toast = useToast();
  const { data, error, loading, reload } = useFetch('/trips');
  const [tripId, setTripId] = useState('');
  const [day, setDay] = useState('1');
  const [creating, setCreating] = useState(false);

  const trips = (data?.items || []).filter((trip) => toDay(trip.endDate) >= localDay(-1));
  const trip = trips.find((x) => x.id === tripId) || trips.find((x) => x.destinationId === destinationId) || trips[0];

  const add = useAction(async (id, dayNumber) => {
    await api.post(`/trips/${id}/places`, { placeId: place.id, dayNumber });
    toast(t('{{name}} added to day {{day}}', { name: place.name, day: dayNumber }));
    onClose();
  });

  const newTrip = creating || (data && !trips.length);
  return (
    <Dialog eyebrow={t('Add to trip')} title={place.name} onClose={onClose}>
      {loading && <Loading rows={1} />}
      {error && <LoadError error={error} onRetry={reload} />}
      {newTrip && (
        <>
          <p className="mb-4 text-sm text-slate-500">{t('Make a trip first. The place goes on day 1.')}</p>
          <TripForm destinationId={destinationId} onCreated={(created) => add.run(created.id, 1)} />
          <div className="mt-3 empty:hidden"><FormError error={add.error} /></div>
        </>
      )}
      {trip && !newTrip && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); add.run(trip.id, Number(day)); }}>
          <Field label={t('Trip')}>
            <select value={trip.id} onChange={(e) => { setTripId(e.target.value); setDay('1'); }}>
              {trips.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
            </select>
          </Field>
          <Field label={t('Day')}>
            <select value={day} onChange={(e) => setDay(e.target.value)}>
              {Array.from({ length: dayCount(trip.startDate, trip.endDate) }, (_, i) => (
                <option key={i} value={i + 1}>{t('Day {{n}}', { n: i + 1 })}, {formatDate(addDays(trip.startDate, i), { weekday: 'short', day: 'numeric', month: 'short' })}</option>
              ))}
            </select>
          </Field>
          <FormError error={add.error} />
          <div className="flex flex-wrap justify-between gap-3">
            <Button variant="ghost" className="border border-dashed border-slate-200" onClick={() => setCreating(true)}><Plus aria-hidden className="h-4 w-4" /> {t('New trip')}</Button>
            <Button type="submit" busy={add.busy}>{t('Add to Trip')}</Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
