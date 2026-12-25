import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CloudSun, Compass, Gem, Languages, Quote, Route, ShieldCheck, Sparkles, Ticket, Users, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DestinationCard from '../components/DestinationCard';
import { LoadError, SkeletonGrid } from '../components/ui';
import { useFeatures, useFetch, useTitle } from '../lib/hooks';
import { fadeUp } from '../lib/motion';

const HERO_PHOTO = 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=1600&q=80';

function SectionHeading({ eyebrow, title, subtitle, center, dark }) {
  return (
    <div className={`mb-10 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <span className="badge-popular mb-3">{eyebrow}</span>
      <h2 className={`font-display text-3xl font-bold sm:text-4xl ${dark ? 'text-white' : ''}`}>{title}</h2>
      {subtitle && <p className="mt-3 text-slate-500">{subtitle}</p>}
    </div>
  );
}

function Hero() {
  const { t } = useTranslation();
  const features = useFeatures();
  const places = useFetch('/places', { limit: 1 });
  const gems = useFetch('/places', { type: 'HIDDEN_GEM', limit: 1 });
  const guides = useFetch('/destinations', { limit: 1 });
  const stats = [
    ['Curated Places', places.data?.total],
    ['Hidden Gems Mapped', gems.data?.total],
    ['Destinations', guides.data?.total],
    ['Languages', 3],
  ];
  return (
    <section className="relative overflow-hidden bg-slate-950 pb-28 pt-20 sm:pb-36 sm:pt-28">
      <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: `url('${HERO_PHOTO}')` }} />
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="pointer-events-none absolute -top-24 right-10 h-72 w-72 animate-float rounded-full bg-brand-500/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 animate-float rounded-full bg-sunset-500/20 blur-3xl" />

      <div className="container-page relative">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mx-auto max-w-3xl text-center">
          <span className="glass-dark mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white/90">
            <Sparkles aria-hidden className="h-3.5 w-3.5 text-sunset-400" /> {features?.ai ? t('Powered by Google Gemini') : t('Made for travel in India')}
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">{t('Plan Less. Travel More.')}</h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/80 sm:text-lg">{t('Your AI-powered travel companion for personalized itineraries, hidden gems, smart routes and seamless trip planning.')}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/planner" className="btn-sunset w-full sm:w-auto">{t('Plan My Trip')} <ArrowRight aria-hidden className="h-4 w-4" /></Link>
            <Link to="/explore?view=destinations" className="btn-secondary w-full !border-white/20 !bg-white/10 !text-white hover:!bg-white/20 sm:w-auto">{t('Explore Destinations')}</Link>
          </div>
        </motion.div>

        <motion.dl
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.5 }}
          className="glass mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-6 rounded-2xl p-6 sm:grid-cols-4"
        >
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse text-center">
              <dt className="mt-1 text-xs text-slate-600">{t(label)}</dt>
              <dd className="font-display text-2xl font-bold">{value ?? '–'}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

function PopularDestinations() {
  const { t } = useTranslation();
  const { data, error, loading, reload } = useFetch('/destinations', { featured: 'true', limit: 6 });
  return (
    <section className="container-page py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow={t('Where to next')} title={t('Popular Destinations')} subtitle={t('Real, curated Indian destinations with weather, hidden gems and a planner ready to go.')} />
        <Link to="/explore?view=destinations" className="btn-ghost mb-10">{t('View all')} <ArrowRight aria-hidden className="h-4 w-4" /></Link>
      </div>
      {loading && <SkeletonGrid count={6} />}
      {error && <LoadError error={error} onRetry={reload} />}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.items.map((d, i) => <DestinationCard key={d.id} destination={d} index={i} />)}
      </div>
    </section>
  );
}

const FEATURES = [
  [Sparkles, 'AI Trip Planner', 'Give your dates, budget and interests, and get a day-by-day itinerary built on our own destination guides.', 'from-brand-500 to-brand-700'],
  [Gem, 'Hidden Gems', 'Itineraries blend must-see attractions with hidden gems and local experiences, clearly labelled so you know what to expect.', 'from-sunset-500 to-sunset-600'],
  [Route, 'Smart Route Planning', 'Each day keeps nearby places together and is drawn on an interactive map, with directions one tap away.', 'from-emerald-500 to-emerald-600'],
  [CloudSun, 'Weather-Aware Planning', 'Live forecasts feed into planning, so you know which days need an umbrella or an indoor plan.', 'from-sky-500 to-sky-600'],
  [Ticket, 'Book Everything in One Place', 'Search flights, trains, hotels, cabs and experiences on trusted sites, and keep every booking with your trip.', 'from-violet-500 to-violet-600'],
  [Wallet, 'Expense Tracking', 'Split costs across your travel group, track spending by category, and see your remaining budget.', 'from-rose-500 to-rose-600'],
];

function FeatureShowcase() {
  const { t } = useTranslation();
  return (
    <section className="bg-slate-50 py-20">
      <div className="container-page">
        <SectionHeading eyebrow={t('What makes IntelliTrip different')} title={t('Everything a modern trip needs, in one place')} center />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([Icon, title, text, accent], i) => (
            <motion.div key={title} {...fadeUp(i)} className="card p-6">
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-glow`}><Icon aria-hidden className="h-5 w-5" /></div>
              <h3 className="mb-2 font-display text-lg font-semibold">{t(title)}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{t(text)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const TRUST = [
  [ShieldCheck, 'Secure, private account'],
  [Languages, 'English, Hindi, Marathi'],
  [Users, 'Group trips & expense split'],
  [Compass, 'Real maps and directions'],
];

function TrustBar() {
  const { t } = useTranslation();
  return (
    <div className="border-y border-slate-100 bg-white py-8">
      <ul className="container-page grid grid-cols-2 gap-6 sm:grid-cols-4">
        {TRUST.map(([Icon, label]) => (
          <li key={label} className="flex items-center justify-center gap-2 text-center text-sm text-slate-500"><Icon aria-hidden className="h-4 w-4 shrink-0 text-brand-600" /> {t(label)}</li>
        ))}
      </ul>
    </div>
  );
}

const STEPS = [
  ['Tell us your vibe', 'Fill in a quick form with your dates, budget and what you enjoy.'],
  ['We plan it', 'Destination guides, the forecast and real distances become a plan for each day.'],
  ['Visualize on the map', 'See your route draw itself, with hidden gems and popular spots marked.'],
  ['Book and go', 'Book on trusted sites, keep the details with your trip, and share the costs.'],
];

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow={t('Simple by design')} title={t('How It Works')} center />
      <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([title, text], i) => (
          <motion.li key={title} {...fadeUp(i)} className="text-center">
            <div aria-hidden className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-bold text-white shadow-glow">{i + 1}</div>
            <h3 className="mb-1.5 font-semibold">{t(title)}</h3>
            <p className="text-sm text-slate-500">{t(text)}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

const IDEAS = [
  ['Goa', 'Five days in Goa with friends: beaches, local food, and places that are not too crowded.'],
  ['Manali', 'A long weekend in Manali for two, with mountains, a little adventure and time to rest.'],
  ['Munnar', 'Six slow days in Munnar with the family: tea gardens, viewpoints and easy walks.'],
];

function TripIdeas() {
  const { t } = useTranslation();
  return (
    <section className="bg-slate-950 py-20">
      <div className="container-page">
        <SectionHeading eyebrow={t('Trip ideas')} title={t('What will you plan first?')} center dark />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {IDEAS.map(([name, text], i) => (
            <motion.div key={name} {...fadeUp(i)} className="glass-dark flex flex-col rounded-2xl p-6 text-white/90">
              <Quote aria-hidden className="mb-3 h-6 w-6 text-sunset-400" />
              <p className="mb-4 flex-1 text-sm leading-relaxed">{t(text)}</p>
              <Link to={`/planner?destination=${name}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline">{t('Plan a trip to {{name}}', { name })} <ArrowRight aria-hidden className="h-4 w-4" /></Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const { t } = useTranslation();
  return (
    <section className="container-page pt-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-sunset-500 px-8 py-16 text-center text-white shadow-glow">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">{t('Ready to plan less and travel more?')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/90">{t('Get a personalized, weather-aware, hidden-gem-filled itinerary in about a minute.')}</p>
        <Link to="/planner" className="btn-secondary mt-8 !bg-white !text-brand-700">{t('Plan My Trip')} <ArrowRight aria-hidden className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}

export default function Landing() {
  useTitle();
  return (
    <>
      <Hero />
      <PopularDestinations />
      <FeatureShowcase />
      <TrustBar />
      <HowItWorks />
      <TripIdeas />
      <FinalCta />
    </>
  );
}
