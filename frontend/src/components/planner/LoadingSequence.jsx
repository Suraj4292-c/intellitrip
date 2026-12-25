import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Sparkles, MapPin, Route, Gem, Layers, CheckCircle2 } from 'lucide-react';

const STEPS = [
  { key: 'understanding', icon: Sparkles },
  { key: 'findingPlaces', icon: MapPin },
  { key: 'checkingRoutes', icon: Route },
  { key: 'findingHiddenGems', icon: Gem },
  { key: 'buildingItinerary', icon: Layers },
];

/** Purely a UI loading sequence (per spec: "these are UI states, not fake
 * backend claims") shown while the real /api/ai/plan request is in flight. */
export default function LoadingSequence() {
  const { t } = useTranslation();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <div className="relative mx-auto mb-6 h-16 w-16">
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-brand-100"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          style={{ borderTopColor: '#0081d1' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="h-6 w-6 text-brand-600" />
        </div>
      </div>

      <div className="space-y-3">
        {STEPS.map((step, i) => (
          <div key={step.key} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left transition ${i === stepIndex ? 'bg-brand-50' : ''}`}>
            {i < stepIndex ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : i === stepIndex ? (
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                <step.icon className="h-4 w-4 shrink-0 text-brand-600" />
              </motion.div>
            ) : (
              <step.icon className="h-4 w-4 shrink-0 text-slate-300" />
            )}
            <span className={`text-sm ${i <= stepIndex ? 'text-slate-700' : 'text-slate-350'} ${i === stepIndex ? 'font-medium' : ''}`}>
              {t(`planner.${step.key}`)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
