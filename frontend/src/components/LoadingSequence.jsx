import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Gem, Layers, MapPin, Route, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const STEPS = [
  [Sparkles, 'Understanding your preferences...'],
  [MapPin, 'Finding interesting places...'],
  [Route, 'Checking routes...'],
  [Gem, 'Finding hidden gems...'],
  [Layers, 'Building your itinerary...'],
];

/** What planning involves, shown while the request runs. It stays on the last step until the plan arrives. */
export default function LoadingSequence() {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    // The form that started this may have been scrolled down.
    window.scrollTo(0, 0);
    const timer = setInterval(() => setCurrent((i) => Math.min(i + 1, STEPS.length - 1)), 2500);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="card mx-auto w-full max-w-md p-8 text-center">
      <div aria-hidden className="relative mx-auto mb-6 h-16 w-16">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600 [animation-duration:2s]" />
        <div className="absolute inset-0 flex items-center justify-center"><Sparkles className="h-6 w-6 text-brand-600" /></div>
      </div>
      <p role="status" className="sr-only">{t(STEPS[current][1])}</p>
      <ul aria-hidden className="space-y-3">
        {STEPS.map(([Icon, label], i) => (
          <li key={label} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left transition ${i === current ? 'bg-brand-50' : ''}`}>
            {i < current ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : (
              <motion.span animate={i === current ? { scale: [1, 1.2, 1] } : {}} transition={{ repeat: Infinity, duration: 1 }}>
                <Icon className={`h-4 w-4 shrink-0 ${i === current ? 'text-brand-600' : 'text-slate-300'}`} />
              </motion.span>
            )}
            <span className={`text-sm ${i === current ? 'font-medium text-slate-700' : i < current ? 'text-slate-700' : 'text-slate-400'}`}>{t(label)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-slate-500">{t('This can take up to a minute.')}</p>
    </div>
  );
}
