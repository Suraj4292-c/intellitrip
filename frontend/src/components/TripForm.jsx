import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import { localDay } from '../lib/format';
import { useAction, useValues } from '../lib/hooks';
import { Button, Field, FormError } from './ui';

/** Makes an empty trip to fill by hand. */
export default function TripForm({ destinationId, onCreated }) {
  const { t } = useTranslation();
  const { values, bind } = useValues({ title: '', startDate: localDay(7), endDate: localDay(9), travelers: '2', budgetInr: '' });
  const create = useAction(async () => {
    const { trip } = await api.post('/trips', {
      ...values,
      destinationId,
      travelers: Number(values.travelers),
      budgetInr: values.budgetInr === '' ? undefined : Number(values.budgetInr),
    });
    await onCreated(trip);
  });
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); create.run(); }}>
      <Field label={t('Trip name')} error={create.fields.title}>
        <input {...bind('title')} maxLength={120} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label={t('Start date')} error={create.fields.startDate}>
          <input type="date" {...bind('startDate')} />
        </Field>
        <Field label={t('End date')} error={create.fields.endDate}>
          <input type="date" min={values.startDate} {...bind('endDate')} />
        </Field>
        <Field label={t('Travelers')} error={create.fields.travelers}>
          <input type="number" min="1" max="30" inputMode="numeric" {...bind('travelers')} />
        </Field>
        <Field label={t('Total budget (₹)')} optional error={create.fields.budgetInr}>
          <input type="number" min="0" inputMode="numeric" {...bind('budgetInr')} />
        </Field>
      </div>
      <FormError error={create.error} shown={['title', 'startDate', 'endDate', 'travelers', 'budgetInr']} />
      <Button type="submit" busy={create.busy} className="w-full">{t('Create trip')}</Button>
    </form>
  );
}
