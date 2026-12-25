import { motion } from 'framer-motion';
import { Bookmark, Gem, MapPin, Plus, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatInr } from '../lib/format';
import { fadeUp } from '../lib/motion';
import Photo from './Photo';

export function TypeBadge({ type, solid = false }) {
  const { t } = useTranslation();
  const kind = type.toLowerCase();
  if (kind === 'custom') return <span className="badge bg-slate-100 text-slate-500">{t('Suggested')}</span>;
  const gem = kind === 'hidden_gem';
  const Icon = gem ? Gem : Star;
  return (
    <span className={`${gem ? 'badge-hidden' : 'badge-popular'} ${solid ? '!bg-white/90' : ''}`}>
      <Icon aria-hidden className="h-3 w-3" /> {gem ? t('Hidden Gem') : t('Popular')}
    </span>
  );
}

export default function PlaceCard({ place, saved, onToggleSave, onAdd, index = 0 }) {
  const { t } = useTranslation();
  return (
    <motion.article {...fadeUp(index)} className="card group flex flex-col overflow-hidden">
      <div className="relative h-40 shrink-0 overflow-hidden">
        <Photo src={place.imageUrl} credit={place.imageCredit} sourceUrl={place.imageSourceUrl} name={place.name} className="h-full" />
        <div className="absolute left-3 top-3"><TypeBadge type={place.type} solid /></div>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={t('Save {{name}}', { name: place.name })}
          onClick={() => onToggleSave(place)}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${saved ? 'bg-brand-600 text-white' : 'bg-white/80 text-slate-600 hover:bg-white'}`}
        >
          <Bookmark aria-hidden className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-1 font-semibold">{place.name}</h3>
        <p className="mb-2 flex-1 text-xs leading-relaxed text-slate-500">{place.description}</p>
        {place.destination && <p className="mb-3 flex items-center gap-1 text-xs text-slate-500"><MapPin aria-hidden className="h-3.5 w-3.5" /> {place.destination.name}</p>}
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-brand-700">{place.avgCostInr ? formatInr(place.avgCostInr) : t('Free')}</span>
          <button type="button" onClick={() => onAdd(place)} aria-label={t('Add {{name}} to a trip', { name: place.name })} className="btn-secondary !px-3 !py-1.5 text-xs">
            <Plus aria-hidden className="h-3.5 w-3.5" /> {t('Add to Trip')}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
