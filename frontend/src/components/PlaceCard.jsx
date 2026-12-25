import { Bookmark, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatInr } from '../lib/format';
import Photo from './Photo';

/** The coloured tab that says what kind of place this is: yellow for popular, green for a hidden gem. */
export function TypeTag({ type }) {
  const { t } = useTranslation();
  const kind = type.toLowerCase();
  if (kind === 'custom') return null;
  const gem = kind === 'hidden_gem';
  return (
    <span className={`inline-block rounded-sm px-2 text-base font-semibold ${gem ? 'bg-board text-white' : 'bg-highway text-ink'}`}>
      {gem ? t('Hidden gem') : t('Popular')}
    </span>
  );
}

export default function PlaceCard({ place, saved, onToggleSave, onAdd, label }) {
  const { t } = useTranslation();
  return (
    <article className="panel flex flex-col overflow-hidden">
      <Photo src={place.imageUrl} credit={place.imageCredit} sourceUrl={place.imageSourceUrl} name={place.name} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <TypeTag type={place.type} />
          <span className="text-base text-muted">
            {place.avgCostInr ? t('about {{amount}}', { amount: formatInr(place.avgCostInr) }) : t('Free entry')}
          </span>
        </div>
        <h3>{label ? `${label}. ${place.name}` : place.name}</h3>
        {place.destination && <p className="text-base text-muted">{place.destination.name}</p>}
        <p className="mb-4 mt-1 flex-1 text-base">{place.description}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => onAdd(place)} aria-label={t('Add {{name}} to a trip', { name: place.name })} className="btn btn-plain flex-1 px-3">
            <Plus aria-hidden className="h-5 w-5" /> {t('Add to trip')}
          </button>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={t('Save {{name}}', { name: place.name })}
            onClick={() => onToggleSave(place)}
            className={`btn-icon border ${saved ? 'border-board bg-board-light text-board' : 'border-ink/30'}`}
          >
            <Bookmark aria-hidden className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  );
}
