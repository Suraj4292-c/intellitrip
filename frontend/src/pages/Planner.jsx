import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DestinationInput from '../components/DestinationInput';
import Milestone from '../components/Milestone';
import { useToast } from '../components/Toast';
import { Button, Choices, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { addDays, dayCount, localDay } from '../lib/format';
import { useAction, useFeatures, useTitle, useValues } from '../lib/hooks';
import { INTERESTS, TRIP_TYPES } from '../lib/options';

function Planning({ destination, days }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="page flex min-h-[70vh] flex-col items-center justify-center text-center">
      <Milestone number={days} unit={days === 1 ? t('day') : t('days')} size="md" />
      <div aria-hidden className="w-full max-w-md overflow-hidden rounded-md bg-[#3a423f] py-4">
        <div className="road-dashes h-1.5 w-[calc(100%+80px)]" />
      </div>
      <h1 className="mt-8">{t('Planning {{name}}', { name: destination })}</h1>
      <p className="mt-2 text-muted">{t('Checking places, distances and the forecast. This can take up to a minute.')}</p>
    </div>
  );
}

export default function Planner() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const features = useFeatures();
  const { maxTripDays, aiPerDay } = user.plan;
  const { values, set, bind } = useValues({
    destination: params.get('destination') || '',
    startLocation: '',
    startDate: params.get('startDate') || localDay(14),
    endDate: params.get('endDate') || localDay(17),
    travelers: '2',
    budgetInr: '',
    tripType: '',
    interests: user.preferences?.interests || [],
    notes: '',
  });
  useTitle(t('Plan a trip'));

  const datesOk = values.startDate && values.endDate >= values.startDate;
  const days = datesOk ? dayCount(values.startDate, values.endDate) : 0;
  const tooLong = days > maxTripDays;

  const plan = useAction(async () => {
    const { itinerary } = await api.post(
      '/ai/plan',
      { ...values, travelers: Number(values.travelers), budgetInr: values.budgetInr === '' ? undefined : Number(values.budgetInr), language: i18n.resolvedLanguage },
      { timeout: 120000 }
    );
    toast('Your trip is ready');
    navigate(`/trips/${itinerary.tripId}`);
  });

  if (plan.busy) return <Planning destination={values.destination} days={days || 1} />;
  const f = plan.fields;
  return (
    <div className="page max-w-3xl">
      <h1>{t('Plan a trip')}</h1>
      <p className="mt-2 text-muted">
        {aiPerDay === null
          ? t('You have Premium: unlimited AI plans, and trips of up to {{n}} days.', { n: maxTripDays })
          : t('Free plan: {{count}} AI plans a day, and trips of up to {{n}} days.', { count: aiPerDay, n: maxTripDays })}
      </p>
      {features && !features.ai && (
        <p className="mt-4 rounded-md bg-highway-light p-3">{t('The AI planner is not switched on yet. Plans are built from our own guides, so pick a destination we cover.')}</p>
      )}
      <form noValidate className="mt-6 space-y-6" onSubmit={(e) => { e.preventDefault(); plan.run(); }}>
        <div className="panel grid gap-5 p-4 sm:grid-cols-2 sm:p-6">
          <Field label={t('Where to?')} error={f.destination}>
            <DestinationInput {...bind('destination')} placeholder={t('For example, Goa')} />
          </Field>
          <Field label={t('Starting from')} optional error={f.startLocation}>
            <input {...bind('startLocation')} maxLength={80} placeholder={t('For example, Pune')} />
          </Field>
          <Field label={t('Start date')} error={f.startDate}>
            <input
              type="date"
              min={localDay()}
              {...bind('startDate')}
              onChange={(e) => {
                const startDate = e.target.value;
                // Moving the start keeps the length of the trip.
                set({ startDate, ...(startDate && datesOk && { endDate: addDays(startDate, days - 1) }) });
              }}
            />
          </Field>
          <Field label={t('End date')} error={tooLong ? t('Your plan covers trips of up to {{n}} days.', { n: maxTripDays }) : f.endDate}>
            <input type="date" min={values.startDate} {...bind('endDate')} />
          </Field>
          <Field label={t('Travellers')} error={f.travelers}>
            <input type="number" min="1" max="30" inputMode="numeric" {...bind('travelers')} />
          </Field>
          <Field label={t('Total budget in ₹')} optional error={f.budgetInr}>
            <input type="number" min="0" inputMode="numeric" {...bind('budgetInr')} />
          </Field>
        </div>
        <Choices legend={t('Who is going?')} options={TRIP_TYPES.map((x) => [x, x])} value={values.tripType} onChange={(tripType) => set({ tripType })} />
        <Choices multiple legend={t('What do you enjoy?')} options={INTERESTS} value={values.interests} onChange={(interests) => set({ interests })} />
        {features?.ai && (
          <Field label={t('Anything else?')} optional hint={t('For example: less crowded places, vegetarian food, and a slow last day.')} error={f.notes}>
            <textarea rows={3} maxLength={1000} {...bind('notes')} />
          </Field>
        )}
        <FormError error={plan.error} shown={['destination', 'startLocation', 'startDate', 'endDate', 'travelers', 'budgetInr', 'notes']} />
        <Button type="submit" disabled={tooLong} className="w-full sm:w-auto">{t('Plan my trip')}</Button>
      </form>
    </div>
  );
}
