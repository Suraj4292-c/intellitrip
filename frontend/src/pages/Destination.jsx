import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MapView from '../components/MapView';
import Photo from '../components/Photo';
import PlaceGrid from '../components/PlaceGrid';
import Weather from '../components/Weather';
import { LoadError, Loading } from '../components/ui';
import { formatInr } from '../lib/format';
import { useFetch, useTitle } from '../lib/hooks';
import NotFound from './NotFound';

export default function Destination() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { data, error, loading, reload } = useFetch(`/destinations/${slug}`);
  const d = data?.destination;
  useTitle(d?.name);

  if (loading) return <div className="page"><Loading rows={2} className="h-64" /></div>;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="page"><LoadError error={error} onRetry={reload} /></div>;
  return (
    <>
      <Photo eager src={d.heroImageUrl} credit={d.imageCredit} sourceUrl={d.imageSourceUrl} name={d.name} className="h-56 sm:h-80 lg:h-96" />
      <div className="page space-y-12">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:gap-12">
          <div>
            <h1 className="text-5xl font-extrabold">{d.name}</h1>
            {d.state && d.state !== d.name && <p className="mt-1 text-muted">{d.state}</p>}
            <p className="mt-4 max-w-prose text-xl">{d.description}</p>
            <Link to={`/planner?destination=${encodeURIComponent(d.name)}`} className="btn btn-primary mt-6">{t('Plan a trip to {{name}}', { name: d.name })}</Link>
          </div>
          <dl className="panel h-fit space-y-4 p-5 md:w-72">
            {d.bestSeason && <div><dt className="text-muted">{t('Best time to go')}</dt><dd className="font-semibold">{d.bestSeason}</dd></div>}
            {d.avgDailyBudgetInr && <div><dt className="text-muted">{t('Typical cost per person')}</dt><dd className="font-semibold">{t('About {{amount}} a day', { amount: formatInr(d.avgDailyBudgetInr) })}</dd></div>}
          </dl>
        </div>
        <section>
          <h2 className="mb-4">{t('Weather this week')}</h2>
          <Weather slug={slug} />
        </section>
        <section>
          <h2 className="mb-4">{t('Where to go')}</h2>
          <MapView points={d.places.map((p, i) => ({ ...p, type: p.type.toLowerCase(), label: String(i + 1) }))} className="mb-6 h-80 sm:h-[26rem]" />
          <PlaceGrid places={d.places} numbered destinationId={d.id} />
        </section>
      </div>
    </>
  );
}
