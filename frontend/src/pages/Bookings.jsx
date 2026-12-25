import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BookingList from '../components/BookingList';
import { Choices, Field } from '../components/ui';
import { localDay } from '../lib/format';
import { useTitle, useValues } from '../lib/hooks';
import { CATEGORIES, SEARCH_FIELDS, partnersFor } from '../lib/partners';

export default function Bookings() {
  const { t } = useTranslation();
  const [category, setCategory] = useState('FLIGHT');
  const { values, bind } = useValues({ from: '', to: '', start: '', end: '', guests: '2' });
  useTitle(t('Bookings'));

  const fields = SEARCH_FIELDS[category];
  const uses = (name) => fields.includes(name);
  const hotel = category === 'HOTEL';
  const ready = ['from', 'to'].every((name) => !uses(name) || values[name].trim());
  return (
    <div className="page space-y-12">
      <section>
        <h1>{t('Bookings')}</h1>
        <p className="mt-2 max-w-prose text-muted">{t('Search here, then book on the company\'s own site. You pay them directly, and they handle changes and refunds.')}</p>
        <div className="panel mt-6 space-y-5 p-4 sm:p-6">
          <Choices legend={t('What do you need?')} options={CATEGORIES} value={category} onChange={setCategory} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {uses('from') && <Field label={t('From')}><input {...bind('from')} maxLength={80} /></Field>}
            {uses('to') && <Field label={uses('from') ? t('To') : t('Where?')}><input {...bind('to')} maxLength={80} /></Field>}
            {uses('start') && <Field label={hotel ? t('Check-in') : t('Date')} optional><input type="date" min={localDay()} {...bind('start')} /></Field>}
            {uses('end') && <Field label={hotel ? t('Check-out') : t('Return')} optional><input type="date" min={values.start || localDay()} {...bind('end')} /></Field>}
            {uses('guests') && <Field label={t('Guests')}><input type="number" min="1" max="30" inputMode="numeric" {...bind('guests')} /></Field>}
          </div>
          <div>
            <h2 className="mb-3 text-lg">{t('Continue on')}</h2>
            <ul className="flex flex-wrap gap-3">
              {partnersFor(category, values).map((p) => {
                const blocked = p.prefilled && !ready;
                return (
                  <li key={p.name}>
                    {blocked ? <span className="btn btn-plain cursor-not-allowed opacity-60">{p.name}</span> : (
                      <a href={p.href} target="_blank" rel="noreferrer" className="btn btn-plain">{p.name}<ExternalLink aria-hidden className="h-4 w-4" /><span className="sr-only">{t('(opens a new tab)')}</span></a>
                    )}
                  </li>
                );
              })}
            </ul>
            {!ready && <p className="mt-3 text-muted">{t('Fill in the places above to open sites with your search ready.')}</p>}
          </div>
        </div>
      </section>
      <BookingList />
    </div>
  );
}
