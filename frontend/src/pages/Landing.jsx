import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DestinationCard from '../components/DestinationCard';
import DestinationInput from '../components/DestinationInput';
import Milestone from '../components/Milestone';
import PlaceGrid from '../components/PlaceGrid';
import { Button, Field, LoadError, Loading } from '../components/ui';
import { dayCount, localDay } from '../lib/format';
import { useFetch, useTitle, useValues } from '../lib/hooks';

/** Hills and an empty highway behind the first screen. */
function Landscape() {
  return (
    <svg aria-hidden viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-x-0 bottom-0 h-[26rem] w-full">
      <circle cx="1050" cy="120" r="46" fill="#f5b800" />
      <path d="M0 270 190 130 330 230 520 90 700 235 880 120 1080 245 1260 140 1440 250V420H0Z" fill="#a9c9bb" />
      <path d="M0 300Q220 200 460 280T940 262T1440 290V420H0Z" fill="#4f8a6e" />
      <path d="M0 336Q360 290 760 326T1440 318V420H0Z" fill="#0f6b47" />
      <path d="M0 366H1440V420H0Z" fill="#3a423f" />
      <path d="M0 393H1440" stroke="#fff" strokeWidth="5" strokeDasharray="60 48" />
    </svg>
  );
}

function StartForm({ values, bind, set }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (values.destination.trim().length < 2) {
      setError('Enter a destination');
      return;
    }
    navigate(`/planner?${new URLSearchParams(values)}`);
  };
  return (
    <form noValidate onSubmit={submit} className="panel mt-7 max-w-xl p-4 shadow-lg sm:p-5">
      <Field label={t('Where to?')} error={error}>
        <DestinationInput {...bind('destination')} placeholder={t('For example, Goa')} />
      </Field>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        <Field label={t('Start date')}>
          <input
            type="date"
            min={localDay()}
            {...bind('startDate')}
            onChange={(e) => set({ startDate: e.target.value, ...(e.target.value > values.endDate && { endDate: e.target.value }) })}
          />
        </Field>
        <Field label={t('End date')}>
          <input type="date" min={values.startDate} {...bind('endDate')} />
        </Field>
      </div>
      <Button type="submit" className="mt-5 w-full">{t('Plan my trip')}</Button>
    </form>
  );
}

const STEPS = [
  ['Say where and when', 'Add who is coming, your budget and what you enjoy, or just describe the trip in your own words.'],
  ['Get a plan for each day', 'Stops are grouped by area, matched to the weather forecast and drawn on a map.'],
  ['Change it and go', 'Ask for changes, download a PDF, keep your bookings together and split costs with friends.'],
];

export default function Landing() {
  const { t } = useTranslation();
  useTitle();
  const form = useValues({ destination: '', startDate: localDay(14), endDate: localDay(17) });
  const guides = useFetch('/destinations', { featured: 'true', limit: 6 });
  const gems = useFetch('/places', { type: 'HIDDEN_GEM', limit: 3 });
  const { destination, startDate, endDate } = form.values;
  const days = startDate && endDate && endDate >= startDate ? dayCount(startDate, endDate) : 1;

  return (
    <>
      <section className="relative overflow-hidden bg-[#dcebe8]">
        <Landscape />
        <div className="relative mx-auto grid max-w-page grid-cols-1 gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-[1fr_auto] lg:gap-16 lg:pt-16">
          <div className="lg:pb-20">
            <h1 className="max-w-xl text-[2.75rem] font-extrabold leading-[1.02] [font-stretch:118%] sm:text-6xl">{t('Plan less. Travel more.')}</h1>
            <p className="mt-4 max-w-lg text-xl">{t('Tell us where you are going in India and get a plan for every day, with the places most visitors miss.')}</p>
            <StartForm {...form} />
          </div>
          <Milestone
            size="lg"
            name={destination.trim() || t('Your next stop')}
            number={days}
            unit={days === 1 ? t('day') : t('days')}
            className="self-end justify-self-center rounded-b-none border-b-0 lg:mr-10"
          />
        </div>
      </section>

      <section className="page">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2>{t('Start from one of our guides')}</h2>
          <Link to="/explore" className="link">{t('See all destinations')}</Link>
        </div>
        {guides.loading && <Loading rows={1} className="h-64" />}
        {guides.error && <LoadError error={guides.error} onRetry={guides.reload} />}
        {guides.data && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {guides.data.items.map((d) => <DestinationCard key={d.id} destination={d} />)}
          </div>
        )}
      </section>

      <section className="border-y border-line bg-white">
        <div className="page">
          <h2 className="mb-8">{t('How it works')}</h2>
          <ol className="relative grid gap-8 md:grid-cols-3 md:gap-10">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4 md:flex-col">
                <Milestone number={i + 1} cap={['black', 'yellow', 'green'][i]} size="md" className="self-start" />
                <div>
                  <h3>{t(title)}</h3>
                  <p className="mt-1 text-muted">{t(text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {gems.data?.items.length > 0 && (
        <section className="page">
          <h2 className="mb-5">{t('Hidden gems worth the detour')}</h2>
          <PlaceGrid places={gems.data.items} />
        </section>
      )}

      <section className="border-t border-line bg-highway-light">
        <div className="page flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2>{t('If something goes wrong')}</h2>
            <p className="mt-1 max-w-xl">{t('Call 112 anywhere in India for police, fire or an ambulance. We can also show the hospitals and police stations closest to you.')}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href="tel:112" className="btn btn-danger">{t('Call 112')}</a>
            <Link to="/emergency" className="btn btn-plain">{t('Emergency help')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
