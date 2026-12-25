import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Car, ExternalLink, Hotel, Info, Plane, Ticket, TrainFront } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Field } from '../components/ui';
import { localDay } from '../lib/format';
import { useTitle, useValues } from '../lib/hooks';
import { CATEGORIES, SEARCH_FIELDS, partnersFor } from '../lib/partners';

const ICONS = { FLIGHT: Plane, TRAIN: TrainFront, HOTEL: Hotel, CAB: Car, EXPERIENCE: Ticket };

export default function BookingSearch() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const tripId = params.get('tripId');
  const [category, setCategory] = useState('FLIGHT');
  const { values, bind } = useValues({ from: '', to: params.get('destination') || '', start: params.get('start') || '', end: params.get('end') || '', guests: '2' });
  useTitle(t('Book Your Trip'));

  const uses = (name) => SEARCH_FIELDS[category].includes(name);
  const hotel = category === 'HOTEL';
  const ready = ['from', 'to'].every((name) => !uses(name) || values[name].trim());
  const Icon = ICONS[category];
  return (
    <div className="container-page py-12">
      <h1 className="mb-2 font-display text-3xl font-bold">{t('Book Your Trip')}</h1>
      <p className="mb-8 max-w-2xl text-slate-500">{t('Search here, then book on the company\'s own site. You pay them directly, and they handle changes and refunds.')}</p>

      <div role="group" aria-label={t('What do you need?')} className="mb-6 flex gap-2 overflow-x-auto p-1">
        {CATEGORIES.map(([key, label]) => {
          const CategoryIcon = ICONS[key];
          return (
            <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)} className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${category === key ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
              <CategoryIcon aria-hidden className="h-4 w-4" /> {t(label)}
            </button>
          );
        })}
      </div>

      <div className="card mb-8 grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {uses('from') && <Field label={category === 'CAB' ? t('Pickup') : t('From')}><input {...bind('from')} maxLength={80} placeholder="Mumbai" /></Field>}
        {uses('to') && <Field label={category === 'CAB' ? t('Drop') : uses('from') ? t('To') : t('Destination')}><input {...bind('to')} maxLength={80} placeholder="Goa" /></Field>}
        {uses('start') && <Field label={hotel ? t('Check-in') : t('Departure Date')} optional><input type="date" min={localDay()} {...bind('start')} /></Field>}
        {uses('end') && <Field label={hotel ? t('Check-out') : t('Return')} optional><input type="date" min={values.start || localDay()} {...bind('end')} /></Field>}
        {uses('guests') && <Field label={t('Guests')}><input type="number" min="1" max="30" inputMode="numeric" {...bind('guests')} /></Field>}
      </div>

      {!ready && <p className="badge-note mb-4 !whitespace-normal py-1.5"><Info aria-hidden className="h-3.5 w-3.5 shrink-0" /> {t('Fill in the places above to open sites with your search ready.')}</p>}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {partnersFor(category, values).map((p) => (
          <li key={p.name} className="card flex items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon aria-hidden className="h-5 w-5" /></span>
              <div>
                <h2 className="font-semibold">{p.name}</h2>
                <p className="text-xs text-slate-500">{p.prefilled ? t('Opens with your search filled in') : t('Opens their search page')}</p>
              </div>
            </div>
            {p.prefilled && !ready ? <span className="btn-primary cursor-not-allowed !px-4 !py-2 text-xs opacity-50">{t('Search')}</span> : (
              <a href={p.href} target="_blank" rel="noreferrer" className="btn-primary !px-4 !py-2 text-xs">{t('Search')}<span className="sr-only"> {p.name} {t('(opens a new tab)')}</span> <ExternalLink aria-hidden className="h-3.5 w-3.5" /></a>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-slate-500">
        {t('Booked something? Save its number so it is easy to find on the way.')}{' '}
        <Link to={tripId ? `/trips/${tripId}?tab=bookings` : '/bookings'} className="link">{t('Go to your bookings')}</Link>
      </p>
    </div>
  );
}
