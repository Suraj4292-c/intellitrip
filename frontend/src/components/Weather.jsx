import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useFetch } from '../lib/hooks';
import { formatDate } from '../lib/format';

const ICONS = [
  [/thunder/i, CloudLightning],
  [/snow/i, CloudSnow],
  [/rain|drizzle/i, CloudRain],
  [/fog/i, CloudFog],
  [/partly/i, CloudSun],
  [/cloud/i, Cloud],
  [/clear/i, Sun],
];

export function WeatherIcon({ condition, className }) {
  const Icon = (ICONS.find(([pattern]) => pattern.test(condition)) || ICONS.at(-1))[1];
  return <Icon aria-hidden className={className} />;
}

/** The next seven days for a destination. */
export default function Weather({ slug }) {
  const { t } = useTranslation();
  const { data, error, loading } = useFetch(`/weather/destination/${slug}`);
  if (loading) return <div className="h-36 animate-pulse rounded-lg bg-ink/10" />;
  if (error) return <p className="text-muted">{t(error.message)}</p>;
  return (
    <ul className="panel flex divide-x divide-line overflow-x-auto">
      {data.forecast.slice(0, 7).map((day) => (
        <li key={day.date} className="min-w-[6.5rem] flex-1 px-3 py-4 text-center">
          <p className="font-semibold">{formatDate(day.date, { weekday: 'short', day: 'numeric' })}</p>
          <WeatherIcon condition={day.condition} className="mx-auto my-2 h-7 w-7 text-board" />
          <p className="text-base leading-snug">{t(day.condition)}</p>
          <p className="font-semibold tabular-nums">{day.maxC}° <span className="font-normal text-muted">{day.minC}°</span></p>
          {day.rainChance >= 20 && <p className="text-base text-muted">{t('{{n}}% rain', { n: day.rainChance })}</p>}
        </li>
      ))}
    </ul>
  );
}
