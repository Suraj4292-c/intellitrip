import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DestinationCard from '../components/DestinationCard';
import PlaceGrid from '../components/PlaceGrid';
import { Button, Choices, Empty, LoadError, PageHeader, SkeletonGrid } from '../components/ui';
import { useFetch, useTitle } from '../lib/hooks';
import { INTERESTS } from '../lib/options';

export default function Explore() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'destinations' ? 'destinations' : 'places';
  const category = params.get('category') || '';
  const destinationId = params.get('destinationId') || '';
  const type = params.get('type') || '';
  const search = params.get('search') || '';
  const [text, setText] = useState(search);
  useTitle(t('Explore'));

  const update = (patch) =>
    setParams((old) => {
      const next = new URLSearchParams(old);
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      return next;
    }, { replace: true });

  // Search once typing pauses.
  useEffect(() => {
    if (text.trim() === search) return undefined;
    const timer = setTimeout(() => update({ search: text.trim() }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only typing starts a search
  }, [text]);

  const destinations = useFetch('/destinations', { limit: 100 });
  const { data, error, loading, reload } = useFetch(
    `/${view}`,
    view === 'places' ? { search, category, type, destinationId, limit: 60 } : { search, limit: 60 }
  );

  return (
    <div className="container-page py-12">
      <PageHeader title={t('Explore Destinations & Places')}>{t('Search real curated attractions and hidden gems across India.')}</PageHeader>

      <div className="card mb-6 flex flex-col gap-4 p-4">
        <div role="group" aria-label={t('Show')} className="flex gap-2 rounded-xl bg-slate-100 p-1 sm:w-80">
          {[['places', 'Places'], ['destinations', 'Destinations']].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={view === key} onClick={() => update({ view: key === 'places' ? '' : key, category: '', type: '', destinationId: '' })} className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${view === key ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" className="input pl-10" aria-label={t('Search')} placeholder={view === 'places' ? t('Search places, e.g. beach, fort, falls...') : t('Search destinations, e.g. Goa, Kerala...')} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        {view === 'places' && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal aria-hidden className="h-4 w-4 text-slate-400" />
              <select aria-label={t('Destination')} className="input !w-auto" value={destinationId} onChange={(e) => update({ destinationId: e.target.value })}>
                <option value="">{t('All destinations')}</option>
                {destinations.data?.items.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select aria-label={t('Kind of place')} className="input !w-auto" value={type} onChange={(e) => update({ type: e.target.value })}>
                <option value="">{t('All types')}</option>
                <option value="POPULAR">{t('Popular')}</option>
                <option value="HIDDEN_GEM">{t('Hidden Gems')}</option>
              </select>
            </div>
            <Choices legend={<span className="sr-only">{t('Interest')}</span>} options={[['', 'All Categories'], ...INTERESTS]} value={category} onChange={(v) => update({ category: v })} />
          </>
        )}
      </div>

      {loading && <SkeletonGrid count={9} />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data?.items.length === 0 && (
        <Empty icon={Search} title={view === 'places' ? t('No places found') : t('No destinations found')} action={<Button variant="secondary" onClick={() => { setText(''); setParams(view === 'places' ? {} : { view }); }}>{t('Clear filters')}</Button>}>
          {t('Try a different word or fewer filters.')}
        </Empty>
      )}
      {data?.items.length > 0 && (view === 'places' ? <PlaceGrid places={data.items} /> : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((d, i) => <DestinationCard key={d.id} destination={d} index={i} />)}
        </div>
      ))}
    </div>
  );
}
