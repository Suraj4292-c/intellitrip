import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatInr } from '../lib/format';
import { fadeUp } from '../lib/motion';
import Photo from './Photo';

export default function DestinationCard({ destination: d, index = 0 }) {
  const { t } = useTranslation();
  return (
    <motion.article {...fadeUp(index)} className="card group relative overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        <Photo src={d.heroImageUrl} credit={d.imageCredit} sourceUrl={d.imageSourceUrl} name={d.name} className="h-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent" />
        <div className="pointer-events-none absolute bottom-3 left-4 text-white">
          <h3 className="font-display text-lg font-bold">{d.name}</h3>
          {d.state && <p className="flex items-center gap-1 text-xs opacity-90"><MapPin aria-hidden className="h-3 w-3" /> {d.state}</p>}
        </div>
      </div>
      <div className="flex items-center justify-between p-4">
        <p className="text-sm text-slate-500">{t('{{n}} places curated', { n: d._count?.places ?? 0 })}</p>
        {d.avgDailyBudgetInr && <p className="text-sm font-semibold text-brand-700">{t('~{{amount}}/day', { amount: formatInr(d.avgDailyBudgetInr) })}</p>}
      </div>
      {/* Covers the card but stays under the photo credit, which is its own link. */}
      <Link to={`/destinations/${d.slug}`} aria-label={d.name} className="absolute inset-0 rounded-2xl" />
    </motion.article>
  );
}
