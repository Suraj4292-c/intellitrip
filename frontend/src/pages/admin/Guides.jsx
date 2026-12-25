import { useState } from 'react';
import { useToast } from '../../components/Toast';
import { Button, Choices, ConfirmDialog, Dialog, Field, FormError, LoadError, Loading } from '../../components/ui';
import { api } from '../../lib/api';
import { useAction, useFetch, useValues } from '../../lib/hooks';

const text = (value) => value ?? '';
const numberOr = (value, empty) => (value === '' ? empty : Number(value));

const DESTINATION_FIELDS = [
  ['name', 'Name'],
  ['slug', 'Web address name', { hint: 'Small letters and dashes, for example mount-abu' }],
  ['state', 'State', { optional: true }],
  ['bestSeason', 'Best time to go', { optional: true }],
  ['latitude', 'Latitude', { type: 'number' }],
  ['longitude', 'Longitude', { type: 'number' }],
  ['avgDailyBudgetInr', 'Cost per day in ₹', { type: 'number', optional: true }],
  ['heroImageUrl', 'Photo link', { optional: true }],
  ['imageCredit', 'Photo credit', { optional: true }],
];
const PLACE_FIELDS = [
  ['name', 'Name'],
  ['avgCostInr', 'Cost per person in ₹', { type: 'number', optional: true }],
  ['latitude', 'Latitude', { type: 'number' }],
  ['longitude', 'Longitude', { type: 'number' }],
  ['imageUrl', 'Photo link', { optional: true }],
  ['imageCredit', 'Photo credit', { optional: true }],
];
const initial = (fields, item) => Object.fromEntries([...fields.map(([key]) => [key, text(item?.[key])]), ['description', text(item?.description)]]);

/** The inputs shared by both forms. */
function GuideFields({ fields, bind, errors }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([key, label, { type, ...rest } = {}]) => (
          <Field key={key} label={label} error={errors[key]} {...rest}><input type={type || 'text'} step={type && 'any'} {...bind(key)} /></Field>
        ))}
      </div>
      <Field label="Description" error={errors.description}><textarea rows={3} maxLength={600} {...bind('description')} /></Field>
    </>
  );
}

function DestinationForm({ item, onSaved, onClose }) {
  const { values, set, bind } = useValues({ ...initial(DESTINATION_FIELDS, item), isFeatured: item?.isFeatured ? 'yes' : 'no' });
  const save = useAction(async () => {
    const body = {
      ...values,
      tags: item?.tags || [],
      isFeatured: values.isFeatured === 'yes',
      latitude: numberOr(values.latitude),
      longitude: numberOr(values.longitude),
      avgDailyBudgetInr: numberOr(values.avgDailyBudgetInr, null),
    };
    await (item ? api.put(`/admin/destinations/${item.id}`, body) : api.post('/admin/destinations', body));
    onSaved();
  });
  return (
    <Dialog title={item ? `Edit ${item.name}` : 'Add a destination'} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
        <GuideFields fields={DESTINATION_FIELDS} bind={bind} errors={save.fields} />
        <Choices legend="Show on the home page" options={[['yes', 'Yes'], ['no', 'No']]} value={values.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
        <FormError error={save.error} shown={Object.keys(values)} />
        <Button type="submit" busy={save.busy}>Save destination</Button>
      </form>
    </Dialog>
  );
}

function PlaceForm({ destination, item, categories, onSaved, onClose }) {
  const { values, set, bind } = useValues({
    ...initial(PLACE_FIELDS, item),
    type: item?.type || 'POPULAR',
    categoryIds: item?.categories.map((c) => c.categoryId) || [],
  });
  const save = useAction(async () => {
    const body = { ...values, destinationId: destination.id, latitude: numberOr(values.latitude), longitude: numberOr(values.longitude), avgCostInr: numberOr(values.avgCostInr, null) };
    await (item ? api.put(`/admin/places/${item.id}`, body) : api.post('/admin/places', body));
    onSaved();
  });
  return (
    <Dialog title={item ? `Edit ${item.name}` : `Add a place in ${destination.name}`} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
        <GuideFields fields={PLACE_FIELDS} bind={bind} errors={save.fields} />
        <Choices legend="Kind of place" options={[['POPULAR', 'Popular'], ['HIDDEN_GEM', 'Hidden gem']]} value={values.type} onChange={(type) => set({ type })} />
        <Choices multiple legend="Interests" options={categories.map((c) => [c.id, c.name])} value={values.categoryIds} onChange={(categoryIds) => set({ categoryIds })} />
        <FormError error={save.error} shown={Object.keys(values)} />
        <Button type="submit" busy={save.busy}>Save place</Button>
      </form>
    </Dialog>
  );
}

export default function Guides() {
  const toast = useToast();
  const [selected, setSelected] = useState('');
  const [dialog, setDialog] = useState(null);
  const list = useFetch('/destinations', { limit: 100 });
  const categories = useFetch('/destinations/categories');
  const slug = selected || list.data?.items[0]?.slug;
  const detail = useFetch(slug ? `/destinations/${slug}` : null);
  const destination = detail.data?.destination;

  const done = (message) => {
    setDialog(null);
    list.reload();
    detail.reload();
    toast(message);
  };
  const remove = useAction(async () => {
    const { kind, item } = dialog;
    await api.delete(`/admin/${kind === 'destination' ? 'destinations' : 'places'}/${item.id}`);
    if (kind === 'destination') setSelected('');
    done('Deleted');
  });

  if (list.error) return <LoadError error={list.error} onRetry={list.reload} />;
  const row = 'flex flex-wrap gap-2';
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Destination" className="w-64">
          <select value={slug || ''} onChange={(e) => setSelected(e.target.value)}>{list.data?.items.map((d) => <option key={d.id} value={d.slug}>{d.name}</option>)}</select>
        </Field>
        <Button onClick={() => setDialog({ form: 'destination' })}>Add a destination</Button>
      </div>
      {detail.error && <LoadError error={detail.error} onRetry={detail.reload} />}
      {!destination && !detail.error && <Loading />}
      {destination && (
        <>
          <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="max-w-prose"><h2 className="font-semibold">{destination.name}</h2><p className="mt-1 text-sm text-slate-500">{destination.description}</p></div>
            <div className={row}>
              <Button variant="secondary" className="!px-4 !py-2 text-xs" onClick={() => setDialog({ form: 'destination', item: destination })}>Edit</Button>
              <Button variant="secondary" className="!px-4 !py-2 text-xs" onClick={() => setDialog({ kind: 'destination', item: destination })}>Delete</Button>
              <Button onClick={() => setDialog({ form: 'place' })}>Add a place</Button>
            </div>
          </div>
          <ul className="card divide-y divide-slate-100">
            {destination.places.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-500">{p.type === 'HIDDEN_GEM' ? 'Hidden gem' : 'Popular'}{!p.imageUrl && ', no photo'}</p></div>
                <div className={row}>
                  <Button variant="secondary" className="!px-4 !py-2 text-xs" aria-label={`Edit ${p.name}`} onClick={() => setDialog({ form: 'place', item: p })}>Edit</Button>
                  <Button variant="secondary" className="!px-4 !py-2 text-xs" aria-label={`Delete ${p.name}`} onClick={() => setDialog({ kind: 'place', item: p })}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {dialog?.form === 'destination' && <DestinationForm item={dialog.item} onSaved={() => done('Destination saved')} onClose={() => setDialog(null)} />}
      {dialog?.form === 'place' && <PlaceForm item={dialog.item} destination={destination} categories={categories.data?.categories || []} onSaved={() => done('Place saved')} onClose={() => setDialog(null)} />}
      {dialog?.kind && (
        <ConfirmDialog title={`Delete ${dialog.item.name}?`} confirmLabel="Delete" busy={remove.busy} error={remove.error} onConfirm={() => remove.run()} onClose={() => setDialog(null)}>
          {dialog.kind === 'destination' ? 'All of its places are deleted too. Trips already planned are kept.' : 'Trips that already include it are kept.'}
        </ConfirmDialog>
      )}
    </div>
  );
}
