import { useTranslation } from 'react-i18next';
import { useTitle } from '../lib/hooks';

const SOURCES = [
  ['Weather', 'Open-Meteo', 'https://open-meteo.com/'],
  ['Maps, hospitals and police stations', 'OpenStreetMap', 'https://www.openstreetmap.org/copyright'],
  ['Driving distances', 'OSRM', 'https://project-osrm.org/'],
  ['Photos', 'Wikimedia Commons', 'https://commons.wikimedia.org/'],
];

export default function About() {
  const { t } = useTranslation();
  useTitle(t('About'));
  return (
    <div className="page max-w-3xl space-y-8">
      <h1>{t('About IntelliTrip')}</h1>
      <p className="text-xl">{t('IntelliTrip helps you plan trips across India: a plan for each day, the weather, a map, your bookings and shared expenses, together in one place.')}</p>
      <section>
        <h2>{t('How plans are made')}</h2>
        <p className="mt-2">{t('Plans start from our own destination guides, the live forecast and real driving distances. AI then arranges them around your dates, budget and interests. When AI is not available, we build a simpler plan from the guides alone and say so on the trip.')}</p>
        <p className="mt-2">{t('Costs are estimates, and opening hours change. Check with the place before you travel.')}</p>
      </section>
      <section>
        <h2>{t('Where our information comes from')}</h2>
        <dl className="panel mt-3 divide-y divide-line">
          {SOURCES.map(([what, name, href]) => (
            <div key={name} className="flex flex-wrap justify-between gap-2 p-4"><dt>{t(what)}</dt><dd><a href={href} target="_blank" rel="noreferrer" className="link">{name}</a></dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
