import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PlaceGrid from '../components/PlaceGrid';
import { Empty, LoadError, Loading } from '../components/ui';
import { useFetch, useTitle } from '../lib/hooks';

export default function Saved() {
  const { t } = useTranslation();
  const [removed, setRemoved] = useState([]);
  const { data, error, loading, reload } = useFetch('/places/saved');
  useTitle(t('Saved places'));
  const places = data?.items.filter((p) => !removed.includes(p.id));
  return (
    <div className="page">
      <h1 className="mb-6">{t('Saved places')}</h1>
      {loading && <Loading rows={1} className="h-64" />}
      {error && <LoadError error={error} onRetry={reload} />}
      {places?.length === 0 && <Empty title={t('Nothing saved yet')} action={<Link to="/explore?view=places" className="btn btn-primary">{t('Find places')}</Link>}>{t('Use the bookmark on any place to keep it here.')}</Empty>}
      {places?.length > 0 && <PlaceGrid places={places} onUnsave={(p) => setRemoved((ids) => [...ids, p.id])} />}
    </div>
  );
}
