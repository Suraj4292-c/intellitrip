import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin, Sparkles, Users, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DestinationInput from '../components/DestinationInput';
import LoadingSequence from '../components/LoadingSequence';
import { useToast } from '../components/Toast';
import { Button, Choices, Field, FormError, IconBadge } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { addDays, dayCount, localDay } from '../lib/format';
import { useAction, useFeatures, useTitle, useValues } from '../lib/hooks';
import { INTERESTS, TRIP_TYPES } from '../lib/options';

export default function Planner() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const features = useFeatures();
  const { maxTripDays, aiPerDay } = user.plan;
  const [mode, setMode] = useState('form');
  const { values, set, bind } = useValues({
    destination: params.get('destination') || '',
    startLocation: '',
    startDate: params.get('startDate') || localDay(14),
    endDate: params.get('endDate') || localDay(17),
    travelers: '2',
    budgetInr: '',
    tripType: TRIP_TYPES[0],
    interests: user.preferences?.interests || [],
    notes: '',
  });
  useTitle(t('AI Planner'));

  const datesOk = values.startDate && values.endDate >= values.startDate;
  const days = datesOk ? dayCount(values.startDate, values.endDate) : 0;
  const tooLong = days > maxTripDays;

  const plan = useAction(async () => {
    const { itinerary } = await api.post(
      '/ai/plan',
      { ...values, notes: mode === 'words' ? values.notes : '', travelers: Number(values.travelers), budgetInr: values.budgetInr === '' ? undefined : Number(values.budgetInr), language: i18n.resolvedLanguage },
      { timeout: 120000 }
    );
    toast('Your trip is ready');
    navigate(`/trips/${itinerary.tripId}`, { state: { isNew: true } });
  });

  if (plan.busy) {
    return <div className="container-page flex min-h-[70vh] items-center justify-center py-12"><LoadingSequence /></div>;
  }
  const f = plan.fields;
  const describing = features?.ai && mode === 'words';
  return (
    <div className="container-page py-12">
      <form noValidate className="card mx-auto max-w-2xl p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); plan.run(); }}>
        <div className="mb-6 flex items-center gap-3">
          <IconBadge icon={Sparkles} className="h-11 w-11" />
          <div>
            <h1 className="font-display text-xl font-bold">{t('Tell us about your dream trip')}</h1>
            <p className="text-sm text-slate-500">
              {aiPerDay === null
                ? t('You have Premium: unlimited AI plans, and trips of up to {{n}} days.', { n: maxTripDays })
                : t('Free plan: {{count}} AI plans a day, and trips of up to {{n}} days.', { count: aiPerDay, n: maxTripDays })}
            </p>
          </div>
        </div>

        {features && !features.ai && (
          <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{t('The AI planner is not switched on yet. Plans are built from our own guides, so pick a destination we cover.')}</p>
        )}
        {features?.ai && (
          <div className="mb-6 flex gap-2 rounded-xl bg-slate-100 p-1">
            {[['form', 'Structured Form'], ['words', 'Describe in Words']].map(([key, label]) => (
              <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${mode === key ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'}`}>{t(label)}</button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field icon={MapPin} label={t('Destination')} error={f.destination} className="sm:col-span-2">
            <DestinationInput {...bind('destination')} placeholder="Goa, Manali, Jaipur..." />
          </Field>
          <Field label={t('Starting location')} optional error={f.startLocation}>
            <input {...bind('startLocation')} maxLength={80} placeholder="Mumbai" />
          </Field>
          <Field icon={Users} label={t('Travelers')} error={f.travelers}>
            <input type="number" min="1" max="30" inputMode="numeric" {...bind('travelers')} />
          </Field>
          <Field icon={Calendar} label={t('Start date')} error={f.startDate}>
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
          <Field icon={Wallet} label={t('Total budget (₹)')} optional error={f.budgetInr}>
            <input type="number" min="0" inputMode="numeric" placeholder="25000" {...bind('budgetInr')} />
          </Field>
          <Field label={t('Trip type')}>
            <select {...bind('tripType')}>{TRIP_TYPES.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select>
          </Field>
        </div>
        <div className="mt-5">
          <Choices multiple legend={t('Interests')} options={INTERESTS} value={values.interests} onChange={(interests) => set({ interests })} />
        </div>
        {describing && (
          <Field className="mt-5" label={t('Describe your trip in your own words')} error={f.notes}>
            <textarea rows={4} maxLength={1000} placeholder={t('For example: less crowded places, vegetarian food, and a slow last day.')} {...bind('notes')} />
          </Field>
        )}
        <div className="mt-5 empty:hidden"><FormError error={plan.error} shown={['destination', 'startLocation', 'startDate', 'endDate', 'travelers', 'budgetInr', ...(describing ? ['notes'] : [])]} /></div>
        <Button type="submit" variant="sunset" disabled={tooLong} className="mt-7 w-full"><Sparkles aria-hidden className="h-4 w-4" /> {t('Generate My Trip')}</Button>
      </form>
    </div>
  );
}
