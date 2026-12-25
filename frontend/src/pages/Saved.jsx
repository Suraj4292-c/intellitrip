import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PlaceGrid from '../components/PlaceGrid';
import { Empty, LoadError, PageHeader, SkeletonGrid } from '../components/ui';
import { useFetch, useTitle } from '../lib/hooks';

export default function Saved() {
  const { t } = useTranslation();
  const [removed, setRemoved] = useState([]);
  const { data, error, loading, reload } = useFetch('/places/saved');
  useTitle(t('Saved places'));
  const places = data?.items.filter((p) => !removed.includes(p.id));
  return (
    <div className="container-page py-12">
      <PageHeader title={t('Saved places')}>{t('Places you bookmarked while exploring.')}</PageHeader>
      {loading && <SkeletonGrid count={3} />}
      {error && <LoadError error={error} onRetry={reload} />}
      {places?.length === 0 && <Empty icon={Bookmark} title={t('Nothing saved yet')} action={<Link to="/explore" className="btn-primary">{t('Find places')}</Link>}>{t('Use the bookmark on any place to keep it here.')}</Empty>}
      {places?.length > 0 && <PlaceGrid places={places} onUnsave={(p) => setRemoved((ids) => [...ids, p.id])} />}
    </div>
  );
}
