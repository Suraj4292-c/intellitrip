import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Droplets, Sun } from 'lucide-react';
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

function WeatherIcon({ condition, className }) {
  const Icon = (ICONS.find(([pattern]) => pattern.test(condition)) || ICONS.at(-1))[1];
  return <Icon aria-hidden className={className} />;
}

const TINTS = [[/rain|drizzle|thunder/i, 'text-sky-500'], [/partly|clear/i, 'text-amber-400']];
const tint = (condition) => TINTS.find(([pattern]) => pattern.test(condition))?.[1] || 'text-slate-400';

/** The next five days for a destination. */
export default function Weather({ slug }) {
  const { t } = useTranslation();
  const { data, error, loading } = useFetch(`/weather/destination/${slug}`);
  if (loading) return <div className="skeleton h-32 w-full" />;
  return (
    <section className="card p-5">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><CloudSun aria-hidden className="h-4 w-4 text-brand-600" /> {t('5-Day Forecast')}</h2>
      {error && <p className="text-sm text-slate-500">{t(error.message)}</p>}
      <ul className="grid grid-cols-5 gap-2">
        {data?.forecast.slice(0, 5).map((day) => (
          <li key={day.date} title={t(day.condition)} className="flex flex-col items-center rounded-xl bg-slate-50 px-1 py-2.5 text-center">
            <p className="mb-1 text-[11px] font-medium text-slate-500">{formatDate(day.date, { weekday: 'short' })}</p>
            <WeatherIcon condition={day.condition} className={`h-6 w-6 ${tint(day.condition)}`} />
            <span className="sr-only">{t(day.condition)}</span>
            <p className="mt-1 text-sm font-semibold text-slate-800">{day.maxC}°C</p>
            <p className="flex items-center gap-0.5 text-[11px] text-slate-500"><Droplets aria-hidden className="h-2.5 w-2.5" /><span className="sr-only">{t('Chance of rain')}</span>{day.rainChance}%</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
