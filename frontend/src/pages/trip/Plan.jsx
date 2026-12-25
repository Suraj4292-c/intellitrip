import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock, CloudSun, IndianRupee, MapPin, Navigation, Send, Umbrella, Wand2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MapView, { MapLegend } from '../../components/MapView';
import { TypeBadge } from '../../components/PlaceCard';
import { useToast } from '../../components/Toast';
import { Button, Empty, FormError } from '../../components/ui';
import { api } from '../../lib/api';
import { formatDate, formatInr } from '../../lib/format';
import { useAction, useFeatures } from '../../lib/hooks';

const SUGGESTIONS = ['Make it cheaper', 'Add more hidden places', 'Remove shopping', 'Add adventure', 'Make it family friendly', 'Add local food', 'Reduce walking', 'Make the trip luxurious'];

function ReplanBar({ tripId, onChanged }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [value, setValue] = useState('');
  const change = useAction(async (instruction) => {
    const { itinerary } = await api.post('/ai/replan', { tripId, instruction, language: i18n.resolvedLanguage }, { timeout: 120000 });
    onChanged(itinerary);
    setValue('');
    toast('Plan updated');
  });
  return (
    <section className="card mt-8 p-4 shadow-glow">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700"><Wand2 aria-hidden className="h-4 w-4 text-brand-600" /> {t('Refine your trip with AI')}</h2>
      <div className="mb-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" disabled={change.busy} onClick={() => change.run(s)} className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50">{t(s)}</button>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); change.run(value.trim()); }}>
        <input className="input" maxLength={500} aria-label={t('What should change?')} placeholder={t('e.g. Make it cheaper, add adventure, remove shopping...')} value={value} onChange={(e) => setValue(e.target.value)} disabled={change.busy} />
        <Button type="submit" busy={change.busy} disabled={value.trim().length < 2} aria-label={t('Update plan')} className="!px-4">{!change.busy && <Send aria-hidden className="h-4 w-4" />}</Button>
      </form>
      {change.busy && <p role="status" className="mt-2 text-xs text-slate-500">{t('Updating the plan. This can take up to a minute.')}</p>}
      <div className="mt-3 empty:hidden"><FormError error={change.error} /></div>
    </section>
  );
}

function Stop({ stop, index, onRemove }) {
  const { t } = useTranslation();
  return (
    <motion.li initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="flex items-start gap-3 py-4 pl-5 pr-3 transition hover:bg-slate-50">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">{index + 1}</div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2"><h3 className="font-medium">{stop.name}</h3><TypeBadge type={stop.type} /></div>
        <p className="mb-2 text-xs leading-relaxed text-slate-500">{stop.description}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {stop.startTime && <span className="flex items-center gap-1"><Clock aria-hidden className="h-3 w-3" /> {[stop.startTime, stop.duration].filter(Boolean).join(' · ')}</span>}
          <span className="flex items-center gap-1"><IndianRupee aria-hidden className="h-3 w-3" /> {stop.estimatedCost > 0 ? t('about {{amount}} per person', { amount: formatInr(stop.estimatedCost) }) : t('Free')}</span>
          {stop.location && <span className="flex items-center gap-1"><MapPin aria-hidden className="h-3 w-3" /> {stop.location}</span>}
          {stop.latitude != null && (
            <a className="link flex items-center gap-1" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${stop.latitude},${stop.longitude}`}><Navigation aria-hidden className="h-3 w-3" /> {t('Directions')}</a>
          )}
        </div>
        {stop.weatherNote && <p className="mt-1.5 flex gap-1.5 text-xs text-amber-700"><Umbrella aria-hidden className="mt-0.5 h-3 w-3 shrink-0" /> {stop.weatherNote}</p>}
      </div>
      <button type="button" className="icon-btn -mt-1 hover:text-rose-500" aria-label={t('Remove {{name}}', { name: stop.name })} onClick={onRemove}><X aria-hidden className="h-4 w-4" /></button>
    </motion.li>
  );
}

function DayCard({ day, active, onRemove }) {
  const { t } = useTranslation();
  return (
    <section id={`day-${day.day}`} className={`card scroll-mt-20 overflow-hidden transition ${active ? 'ring-2 ring-brand-400' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{t('Day {{n}}', { n: day.day })} · {formatDate(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}</p>
          {day.title && <h2 className="font-display text-base font-bold">{day.title}</h2>}
        </div>
        {day.weatherSummary && <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-slate-500 shadow-sm"><CloudSun aria-hidden className="h-3.5 w-3.5" /> {day.weatherSummary}</span>}
      </div>
      {day.activities.length ? (
        <ol className="divide-y divide-slate-100">{day.activities.map((stop, i) => <Stop key={stop.id} stop={stop} index={i} onRemove={() => onRemove(stop)} />)}</ol>
      ) : (
        <p className="p-5 text-sm text-slate-500">{t('Nothing planned for this day.')} <Link to="/explore" className="link">{t('Find places')}</Link></p>
      )}
    </section>
  );
}

/** Counts up to `total` so that a new trip's route draws itself, once. */
function useReveal(total, on) {
  const still = useReducedMotion();
  const [count, setCount] = useState(on && !still ? 1 : Infinity);
  useEffect(() => {
    if (count >= total) return undefined;
    const timer = setTimeout(() => setCount((n) => n + 1), 450);
    return () => clearTimeout(timer);
  }, [count, total]);
  return count;
}

export default function Plan({ itinerary, onChanged, reload }) {
  const { t } = useTranslation();
  const toast = useToast();
  const features = useFeatures();
  const { state } = useLocation();
  const [active, setActive] = useState(null);
  const { tripId, days, summary, isAiGenerated, sources } = itinerary;
  const points = useMemo(() => days.flatMap((d) => d.activities.filter((a) => a.latitude != null)), [days]);
  const revealCount = useReveal(points.length, state?.isNew);

  if (!days.length) {
    return (
      <Empty icon={MapPin} title={t('Nothing planned yet')} action={<Link to="/explore" className="btn-primary">{t('Find places')}</Link>}>
        {t('Open a place in Explore and choose "Add to Trip".')}
      </Empty>
    );
  }
  const goTo = (number) => {
    setActive(number);
    document.getElementById(`day-${number}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const remove = async (stop) => {
    try {
      await api.delete(`/trips/${tripId}/items/${stop.id}`);
      onChanged({ ...itinerary, days: days.map((d) => ({ ...d, activities: d.activities.filter((a) => a.id !== stop.id) })) });
      reload();
      toast(t('{{name}} removed', { name: stop.name }));
    } catch (err) {
      toast(err.message, { error: true });
    }
  };

  return (
    <>
      {summary && <p className="mb-6 max-w-3xl text-sm leading-relaxed text-slate-600">{summary}</p>}
      <div className="mb-6 flex gap-2 overflow-x-auto p-1" role="group" aria-label={t('Days')}>
        {days.map((d) => (
          <button key={d.day} type="button" aria-pressed={active === d.day} onClick={() => goTo(d.day)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${active === d.day ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{t('Day {{n}}', { n: d.day })}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          {days.map((day) => <DayCard key={day.day} day={day} active={active === day.day} onRemove={remove} />)}
        </div>
        <div className="lg:col-span-2">
          <div className="space-y-4 lg:sticky lg:top-24">
            <MapView route points={points} revealCount={revealCount} className="h-80 lg:h-[min(520px,calc(100vh-14rem))]" />
            <MapLegend />
            <p className="text-xs text-slate-500">
              {isAiGenerated
                ? t('Planned with AI. Check opening hours and prices before you go.')
                : t('Built from our own guides, not by AI. Check opening hours and prices before you go.')}
            </p>
            {sources.length > 0 && (
              <p className="text-xs text-slate-500">
                {t('Travel guides looked up for this plan:')}{' '}
                {sources.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a className="link" href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}. Wikivoyage, CC BY-SA 4.0.
              </p>
            )}
          </div>
        </div>
      </div>
      {features?.ai && <ReplanBar tripId={tripId} onChanged={(next) => { onChanged(next); reload(); }} />}
    </>
  );
}
