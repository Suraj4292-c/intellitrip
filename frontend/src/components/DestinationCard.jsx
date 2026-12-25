import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatInr } from '../lib/format';
import Photo from './Photo';

export default function DestinationCard({ destination: d }) {
  const { t } = useTranslation();
  return (
    <article className="panel relative flex flex-col overflow-hidden transition-colors hover:border-ink">
      <Photo src={d.heroImageUrl} credit={d.imageCredit} sourceUrl={d.imageSourceUrl} name={d.name} className="aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-xl">
          <Link to={`/destinations/${d.slug}`} className="after:absolute after:inset-0">{d.name}</Link>
        </h3>
        {d.state && d.state !== d.name && <p className="text-base text-muted">{d.state}</p>}
        <p className="mt-1 flex-1 text-base">{d.description}</p>
        {d.avgDailyBudgetInr && <p className="mt-3 text-base font-semibold">{t('About {{amount}} a day', { amount: formatInr(d.avgDailyBudgetInr) })}</p>}
      </div>
    </article>
  );
}
