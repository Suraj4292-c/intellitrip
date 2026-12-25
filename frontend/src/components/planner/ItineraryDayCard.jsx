import { motion } from 'framer-motion';
import { Clock, IndianRupee, CloudRain, MapPin } from 'lucide-react';
import { formatInr } from '../../utils/format';

export default function ItineraryDayCard({ day, active, onSelectActivity, activeActivityId }) {
  return (
    <div className={`card overflow-hidden transition ${active ? 'ring-2 ring-brand-400' : ''}`}>
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Day {day.day}</p>
          <h3 className="font-display text-base font-bold text-slate-900">{day.title}</h3>
        </div>
        {day.weatherSummary && (
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-slate-500 shadow-sm">
            <CloudRain className="h-3.5 w-3.5" /> {day.weatherSummary}
          </span>
        )}
      </div>

      <div className="divide-y divide-slate-50">
        {day.activities.map((a, idx) => (
          <motion.button
            key={a.id || idx}
            onClick={() => onSelectActivity?.(a)}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`flex w-full items-start gap-3 px-5 py-4 text-left transition hover:bg-slate-50 ${activeActivityId === (a.id || `${day.day}-${idx}`) ? 'bg-brand-50/60' : ''}`}
          >
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">
              {idx + 1}
            </div>
            <div className="flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h4 className="font-medium text-slate-900">{a.name}</h4>
                {a.type === 'hidden_gem' ? <span className="badge-hidden">Hidden Gem</span> : a.type === 'custom' ? <span className="badge bg-slate-100 text-slate-500">Suggested</span> : <span className="badge-popular">Popular</span>}
              </div>
              <p className="mb-2 text-xs text-slate-500">{a.description}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                {a.startTime && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {a.startTime}{a.duration ? ` · ${a.duration}` : ''}</span>}
                <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatInr(a.estimatedCost)}</span>
                {a.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {a.location}</span>}
              </div>
              {a.weatherNote && <p className="mt-1.5 text-xs text-amber-600">☂ {a.weatherNote}</p>}
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
