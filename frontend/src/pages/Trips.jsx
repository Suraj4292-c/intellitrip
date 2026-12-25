import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Milestone from '../components/Milestone';
import TripForm from '../components/TripForm';
import { Button, Dialog, Empty, LoadError, Loading } from '../components/ui';
import { dayCount, formatDateRange, localDay, toDay } from '../lib/format';
import { useFetch, useTitle } from '../lib/hooks';

function TripRow({ trip, past }) {
  const { t } = useTranslation();
  const days = dayCount(trip.startDate, trip.endDate);
  return (
    <li className="panel relative flex items-center gap-4 p-4 transition-colors hover:border-ink">
      <Milestone size="md" number={days} unit={days === 1 ? t('day') : t('days')} cap={past ? 'black' : 'yellow'} />
      <div className="min-w-0">
        <h3 className="text-xl"><Link to={`/trips/${trip.id}`} className="after:absolute after:inset-0">{trip.title}</Link></h3>
        <p className="text-muted">{formatDateRange(trip.startDate, trip.endDate)}</p>
        {trip.destination && <p>{trip.destination.name}</p>}
      </div>
    </li>
  );
}

export default function Trips() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const { data, error, loading, reload } = useFetch('/trips');
  useTitle(t('Your trips'));

  const isPast = (trip) => toDay(trip.endDate) < localDay();
  const groups = data && [
    ['Coming up', data.items.filter((x) => !isPast(x)).reverse(), false],
    ['Past trips', data.items.filter(isPast), true],
  ];
  return (
    <div className="page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1>{t('Your trips')}</h1>
        <div className="flex flex-wrap gap-3">
          <Button variant="plain" onClick={() => setCreating(true)}>{t('Start an empty trip')}</Button>
          <Link to="/planner" className="btn btn-primary">{t('Plan a trip')}</Link>
        </div>
      </div>
      {loading && <Loading />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data?.items.length === 0 && <Empty title={t('No trips yet')}>{t('Plan one with your dates and interests, or start empty and add places yourself.')}</Empty>}
      <div className="space-y-10">
        {groups?.map(([title, trips, past]) => trips.length > 0 && (
          <section key={title}>
            <h2 className="mb-4">{t(title)}</h2>
            <ul className="grid gap-4 md:grid-cols-2">{trips.map((trip) => <TripRow key={trip.id} trip={trip} past={past} />)}</ul>
          </section>
        ))}
      </div>
      {creating && (
        <Dialog title={t('Start an empty trip')} onClose={() => setCreating(false)}>
          <TripForm onCreated={(trip) => navigate(`/trips/${trip.id}`)} />
        </Dialog>
      )}
    </div>
  );
}
