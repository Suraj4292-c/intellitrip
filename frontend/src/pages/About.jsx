import { motion } from 'framer-motion';
import { Compass, Globe2, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IconBadge } from '../components/ui';
import { useTitle } from '../lib/hooks';

const SOURCES = [
  ['Weather', 'Open-Meteo', 'https://open-meteo.com/'],
  ['Maps, hospitals and police stations', 'OpenStreetMap', 'https://www.openstreetmap.org/copyright'],
  ['Driving distances', 'OSRM', 'https://project-osrm.org/'],
  ['Travel guides', 'Wikivoyage', 'https://en.wikivoyage.org/'],
  ['Photos', 'Wikimedia Commons', 'https://commons.wikimedia.org/'],
];

const PILLARS = [
  [Sparkles, 'AI-first planning', 'Every itinerary starts from our own destination guides, the live forecast and real distances. AI then arranges them around your dates, budget and interests.'],
  [Globe2, 'Built for Indian travel', 'Curated Indian destinations, budgets in rupees, trains as well as flights, and full Hindi and Marathi support.'],
  [ShieldCheck, 'Honest by design', 'Costs are estimates and opening hours change, so check before you go. A plan made without AI says so, and bookings happen on the company\'s own site.'],
];

export default function About() {
  const { t } = useTranslation();
  useTitle(t('About IntelliTrip'));
  return (
    <div className="container-page py-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <IconBadge icon={Compass} />
        <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{t('About IntelliTrip')}</h1>
        <p className="mt-4 text-slate-500">{t('IntelliTrip helps you plan trips across India: a plan for each day, the weather, a map, your bookings and shared expenses, together in one place.')}</p>
      </motion.div>
      <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {PILLARS.map(([Icon, title, text]) => (
          <section key={title} className="card p-6">
            <Icon aria-hidden className="mb-3 h-6 w-6 text-brand-600" />
            <h2 className="mb-1.5 font-semibold">{t(title)}</h2>
            <p className="text-sm text-slate-500">{t(text)}</p>
          </section>
        ))}
      </div>
      <section className="mx-auto mt-16 max-w-2xl">
        <h2 className="mb-3 text-center font-semibold">{t('Where our information comes from')}</h2>
        <dl className="card divide-y divide-slate-100 text-sm">
          {SOURCES.map(([what, name, href]) => (
            <div key={name} className="flex flex-wrap justify-between gap-2 p-4"><dt className="text-slate-600">{t(what)}</dt><dd><a href={href} target="_blank" rel="noreferrer" className="link">{name}</a></dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
