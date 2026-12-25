import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, IndianRupee, MapPin, Sparkles, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MapView, { MapLegend } from '../components/MapView';
import Photo from '../components/Photo';
import PlaceGrid from '../components/PlaceGrid';
import Weather from '../components/Weather';
import { LoadError, PageLoader } from '../components/ui';
import { formatInr } from '../lib/format';
import { useFetch, useTitle } from '../lib/hooks';
import NotFound from './NotFound';

export default function Destination() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { data, error, loading, reload } = useFetch(`/destinations/${slug}`);
  const d = data?.destination;
  useTitle(d?.name);

  if (loading) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-page py-16"><LoadError error={error} onRetry={reload} /></div>;
  const groups = [
    ['Popular Attractions', d.places.filter((p) => p.type === 'POPULAR')],
    ['Hidden Gems', d.places.filter((p) => p.type === 'HIDDEN_GEM')],
  ];
  return (
    <>
      <section className="relative h-[46vh] min-h-[320px] overflow-hidden">
        <Photo eager src={d.heroImageUrl} credit={d.imageCredit} sourceUrl={d.imageSourceUrl} name={d.name} className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
        <div className="container-page relative flex h-full flex-col justify-end pb-10 text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-2 flex items-center gap-1.5 text-sm text-white/80"><MapPin aria-hidden className="h-4 w-4" /> {[d.state !== d.name && d.state, t('India')].filter(Boolean).join(', ')}</p>
            <h1 className="font-display text-4xl font-bold sm:text-5xl">{d.name}</h1>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/90">
              {d.bestSeason && <span className="flex items-center gap-1.5"><Calendar aria-hidden className="h-4 w-4" /> {t('Best: {{season}}', { season: d.bestSeason })}</span>}
              {d.avgDailyBudgetInr && <span className="flex items-center gap-1.5"><IndianRupee aria-hidden className="h-4 w-4" /> {t('~{{amount}}/day', { amount: formatInr(d.avgDailyBudgetInr) })}</span>}
              <span className="flex items-center gap-1.5"><Star aria-hidden className="h-4 w-4" /> {t('{{n}} places curated', { n: d.places.length })}</span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container-page grid grid-cols-1 gap-8 py-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div>
            <p className="leading-relaxed text-slate-600">{d.description}</p>
            <Link to={`/planner?destination=${encodeURIComponent(d.name)}`} className="btn-sunset mt-6"><Sparkles aria-hidden className="h-4 w-4" /> {t('Plan a trip to {{name}}', { name: d.name })}</Link>
          </div>
          {groups.map(([title, places]) => places.length > 0 && (
            <section key={title}>
              <h2 className="mb-4 font-display text-xl font-bold">{t(title)}</h2>
              <PlaceGrid places={places} columns={2} destinationId={d.id} />
            </section>
          ))}
        </div>
        <div className="space-y-6">
          <Weather slug={slug} />
          <section>
            <h2 className="mb-3 font-semibold">{t('Map')}</h2>
            <MapView points={d.places.map((p) => ({ ...p, type: p.type.toLowerCase() }))} className="mb-3 h-[420px]" />
            <MapLegend />
          </section>
        </div>
      </div>
    </>
  );
}
