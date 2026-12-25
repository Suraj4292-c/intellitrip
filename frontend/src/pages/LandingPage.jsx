import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Sparkles, MapPin, Compass, CloudSun, Wallet, Ticket, Gem, Route,
  ArrowRight, Star, Quote, ShieldCheck, Languages, Users,
} from 'lucide-react';
import { destinationService } from '../services/destinationService';
import { SkeletonGrid } from '../components/common/Skeleton';
import { formatInr } from '../utils/format';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

function SectionHeading({ eyebrow, title, subtitle, center }) {
  return (
    <div className={`mb-10 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <span className="badge-popular mb-3">{eyebrow}</span>
      <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-slate-500">{subtitle}</p>}
    </div>
  );
}

function Hero() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden bg-slate-950 pb-28 pt-20 sm:pb-36 sm:pt-28">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-60"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=1600&q=80')" }}
      />
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="pointer-events-none absolute -top-24 right-10 h-72 w-72 animate-float rounded-full bg-brand-500/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 animate-float rounded-full bg-sunset-500/20 blur-3xl" />

      <div className="container-page relative">
        <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp} className="mx-auto max-w-3xl text-center">
          <span className="glass-dark mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white/90">
            <Sparkles className="h-3.5 w-3.5 text-sunset-400" /> Powered by Google Gemini + RAG
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">{t('hero.title')}</h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/80 sm:text-lg">{t('hero.subtitle')}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/planner" className="btn-sunset w-full sm:w-auto">
              {t('hero.planTrip')} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/explore" className="btn-secondary w-full !bg-white/10 !text-white !border-white/20 hover:!bg-white/20 sm:w-auto">
              {t('hero.explore')}
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={1}
          variants={fadeUp}
          className="glass mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-6 rounded-2xl p-6 sm:grid-cols-4"
        >
          {[
            { label: 'Curated Places', value: '500+' },
            { label: 'Hidden Gems Mapped', value: '150+' },
            { label: 'Languages', value: '3' },
            { label: 'AI Itineraries', value: 'Unlimited' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function PopularDestinations() {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState(null);

  useEffect(() => {
    destinationService
      .list({ featured: 'true', limit: 6 })
      .then((res) => setDestinations(res.data.items))
      .catch(() => setDestinations([]));
  }, []);

  return (
    <section className="container-page py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Where to next" title={t('sections.popularDestinations')} subtitle="Real, curated Indian destinations with weather, hidden gems and ready-made itineraries." />
        <Link to="/explore" className="btn-ghost hidden sm:inline-flex">
          {t('common.viewAll')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {destinations === null && <SkeletonGrid count={6} />}
      {destinations?.length === 0 && <p className="text-slate-500">No destinations yet — run the database seed script.</p>}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {destinations?.map((d, i) => (
          <motion.div key={d.id} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}>
            <Link to={`/destinations/${d.slug}`} className="card group block overflow-hidden">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={d.heroImageUrl || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'}
                  alt={d.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent" />
                <div className="absolute bottom-3 left-4 text-white">
                  <p className="font-display text-lg font-bold">{d.name}</p>
                  <p className="flex items-center gap-1 text-xs opacity-90"><MapPin className="h-3 w-3" /> {d.state}</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4">
                <p className="text-sm text-slate-500">{d._count?.places ?? 0} places curated</p>
                {d.avgDailyBudgetInr && <p className="text-sm font-semibold text-brand-700">~{formatInr(d.avgDailyBudgetInr)}/day</p>}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function FeatureShowcase() {
  const { t } = useTranslation();
  const features = [
    {
      icon: Sparkles,
      title: t('sections.aiPlanner'),
      desc: 'Describe your trip in plain language — Gemini + our RAG pipeline retrieves real destination data and builds a validated, structured itinerary.',
      accent: 'from-brand-500 to-brand-700',
    },
    {
      icon: Gem,
      title: t('sections.hiddenGems'),
      desc: 'Every itinerary blends must-see attractions with verified hidden gems and local experiences, clearly labelled so you know what to expect.',
      accent: 'from-sunset-500 to-sunset-600',
    },
    {
      icon: Route,
      title: t('sections.smartRoutes'),
      desc: 'Day-wise routes are geography-aware and rendered on an interactive map with animated markers and real driving directions.',
      accent: 'from-emerald-500 to-emerald-600',
    },
    {
      icon: CloudSun,
      title: t('sections.weather'),
      desc: 'Live OpenWeather forecasts feed directly into planning — rainy day forecast means the AI swaps in an indoor alternative automatically.',
      accent: 'from-sky-500 to-sky-600',
    },
    {
      icon: Ticket,
      title: t('sections.booking'),
      desc: 'Search and book flights, hotels, cabs and experiences through a unified provider abstraction, then pay instantly via UPI.',
      accent: 'from-violet-500 to-violet-600',
    },
    {
      icon: Wallet,
      title: 'Expense Tracking',
      desc: 'Split costs across your travel group automatically, track category-wise spend, and see your remaining budget in real time.',
      accent: 'from-rose-500 to-rose-600',
    },
  ];

  return (
    <section className="bg-slate-50 py-20">
      <div className="container-page">
        <SectionHeading eyebrow="What makes IntelliTrip different" title="Everything a modern trip needs, in one place" center />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              className="card group p-6 transition hover:-translate-y-1"
            >
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.accent} text-white shadow-glow`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = useTranslation();
  const steps = [
    { title: 'Tell us your vibe', desc: 'Fill a quick form or just describe your trip in natural language.' },
    { title: 'AI + RAG plans it', desc: 'We retrieve real destination data and weather, then Gemini builds a validated itinerary.' },
    { title: 'Visualize on the map', desc: 'Watch your route animate day-by-day with hidden gems and popular spots marked.' },
    { title: 'Book & pay via UPI', desc: 'Reserve flights, hotels, cabs and experiences, then pay instantly with your favorite UPI app.' },
  ];
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow="Simple by design" title={t('sections.howItWorks')} center />
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <motion.div key={s.title} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp} className="relative text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-bold text-white shadow-glow">
              {i + 1}
            </div>
            <h3 className="mb-1.5 font-semibold text-slate-900">{s.title}</h3>
            <p className="text-sm text-slate-500">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const { t } = useTranslation();
  const stories = [
    { name: 'Ananya R.', trip: 'Goa, 5 days', quote: 'The hidden gem beach it found wasn\'t on any blog I read. Genuinely felt like a local plan, not a template.' },
    { name: 'Rohit & friends', trip: 'Manali, 4 days', quote: 'Told it our budget in one sentence and it planned adventure activities around the rain forecast automatically.' },
    { name: 'The Kulkarni Family', trip: 'Munnar, 6 days', quote: 'Expense splitting after the trip saved us an entire evening of spreadsheet math.' },
  ];
  return (
    <section className="bg-slate-950 py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Traveler stories" title={t('sections.testimonials')} center />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {stories.map((s, i) => (
            <motion.div
              key={s.name}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              className="glass-dark rounded-2xl p-6 text-white/90"
            >
              <Quote className="mb-3 h-6 w-6 text-sunset-400" />
              <p className="mb-4 text-sm leading-relaxed">{s.quote}</p>
              <div className="flex items-center gap-1 text-sunset-400">
                {Array.from({ length: 5 }).map((_, idx) => <Star key={idx} className="h-3.5 w-3.5 fill-current" />)}
              </div>
              <p className="mt-3 text-sm font-semibold">{s.name}</p>
              <p className="text-xs text-white/50">{s.trip}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-white/40">Illustrative traveler stories for demo purposes — not verified third-party reviews.</p>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = [
    { icon: ShieldCheck, label: 'Secure JWT + OTP Auth' },
    { icon: Languages, label: 'English, Hindi, Marathi' },
    { icon: Users, label: 'Group trips & expense split' },
    { icon: Compass, label: 'Real map-based navigation' },
  ];
  return (
    <div className="border-y border-slate-100 bg-white py-8">
      <div className="container-page grid grid-cols-2 gap-6 sm:grid-cols-4">
        {items.map((it) => (
          <div key={it.label} className="flex items-center justify-center gap-2 text-center text-sm text-slate-500">
            <it.icon className="h-4 w-4 text-brand-600" /> {it.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function FinalCta() {
  const { t } = useTranslation();
  return (
    <section className="container-page pb-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-sunset-500 px-8 py-16 text-center text-white shadow-glow">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">Ready to plan less and travel more?</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/85">Get a personalized, weather-aware, hidden-gem-filled itinerary in under a minute.</p>
        <Link to="/planner" className="btn-secondary mt-8 inline-flex !bg-white !text-brand-700">
          {t('hero.planTrip')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div>
      <Hero />
      <PopularDestinations />
      <FeatureShowcase />
      <TrustBar />
      <HowItWorks />
      <Testimonials />
      <FinalCta />
    </div>
  );
}
