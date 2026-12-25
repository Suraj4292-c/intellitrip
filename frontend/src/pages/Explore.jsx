import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DestinationCard from '../components/DestinationCard';
import PlaceGrid from '../components/PlaceGrid';
import { Button, Choices, Empty, LoadError, Loading } from '../components/ui';
import { useFetch, useTitle } from '../lib/hooks';
import { INTERESTS } from '../lib/options';

export default function Explore() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'places' ? 'places' : 'destinations';
  const category = params.get('category') || '';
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

  const { data, error, loading, reload } = useFetch(
    `/${view}`,
    view === 'places' ? { search, category, type, limit: 60 } : { search, limit: 60 }
  );

  return (
    <div className="page">
      <h1>{t('Explore India')}</h1>
      <div className="mb-8 mt-6 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="relative flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-muted" />
            <input type="search" className="input pl-10" aria-label={t('Search')} placeholder={t('Search')} value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <Choices
            legend={<span className="sr-only">{t('Show')}</span>}
            options={[['destinations', 'Destinations'], ['places', 'Places']]}
            value={view}
            onChange={(v) => update({ view: v === 'places' ? v : '', category: '', type: '' })}
          />
        </div>
        {view === 'places' && (
          <>
            <Choices legend={t('Kind of place')} options={[['', 'All'], ['POPULAR', 'Popular'], ['HIDDEN_GEM', 'Hidden gems']]} value={type} onChange={(v) => update({ type: v })} />
            <Choices legend={t('Interest')} options={[['', 'All'], ...INTERESTS]} value={category} onChange={(v) => update({ category: v })} />
          </>
        )}
      </div>

      {loading && <Loading rows={2} className="h-64" />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data?.items.length === 0 && (
        <Empty title={t('Nothing matches')} action={<Button variant="plain" onClick={() => { setText(''); setParams(view === 'places' ? { view } : {}); }}>{t('Clear filters')}</Button>}>
          {t('Try a different word or fewer filters.')}
        </Empty>
      )}
      {data?.items.length > 0 && (view === 'places' ? <PlaceGrid places={data.items} /> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((d) => <DestinationCard key={d.id} destination={d} />)}
        </div>
      ))}
    </div>
  );
}
