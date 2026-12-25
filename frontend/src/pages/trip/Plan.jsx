import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Umbrella, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MapView from '../../components/MapView';
import Milestone from '../../components/Milestone';
import { TypeTag } from '../../components/PlaceCard';
import { useToast } from '../../components/Toast';
import { Button, Empty, Field, FormError } from '../../components/ui';
import { api } from '../../lib/api';
import { formatDate, formatInr } from '../../lib/format';
import { useAction, useFeatures } from '../../lib/hooks';

const CAPS = { popular: 'yellow', hidden_gem: 'green', custom: 'orange' };

function ChangePlan({ tripId, onChanged }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [instruction, setInstruction] = useState('');
  const change = useAction(async () => {
    const { itinerary } = await api.post('/ai/replan', { tripId, instruction, language: i18n.resolvedLanguage }, { timeout: 120000 });
    onChanged(itinerary);
    setInstruction('');
    toast('Plan updated');
  });
  return (
    <form className="panel space-y-3 p-4" onSubmit={(e) => { e.preventDefault(); change.run(); }}>
      <Field label={t('Change this plan')} hint={t('For example: make day 2 slower, or swap shopping for a beach.')} error={change.fields.instruction}>
        <textarea rows={2} maxLength={500} value={instruction} onChange={(e) => setInstruction(e.target.value)} />
      </Field>
      <FormError error={change.error} shown={['instruction']} />
      <Button type="submit" busy={change.busy} disabled={instruction.trim().length < 2}>{change.busy ? t('Updating the plan') : t('Update plan')}</Button>
    </form>
  );
}

function Stop({ stop, number, onRemove }) {
  const { t } = useTranslation();
  return (
    <li className="relative flex gap-4 pb-7 last:pb-0">
      <Milestone number={number} cap={CAPS[stop.type]} className="z-10 self-start" />
      <div className="min-w-0 flex-1">
        <p className="text-base text-muted">{[stop.startTime, stop.duration].filter(Boolean).join(', ')}</p>
        <h3 className="text-xl">{stop.name}</h3>
        <p className="mt-1">{stop.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
          <TypeTag type={stop.type} />
          {stop.estimatedCost > 0 && <span>{t('about {{amount}} per person', { amount: formatInr(stop.estimatedCost) })}</span>}
          {stop.latitude != null && (
            <a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${stop.latitude},${stop.longitude}`}>{t('Directions')}</a>
          )}
        </div>
        {stop.weatherNote && <p className="mt-2 flex gap-2 text-base"><Umbrella aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-board" />{stop.weatherNote}</p>}
      </div>
      <button type="button" className="btn-icon -mt-1" aria-label={t('Remove {{name}}', { name: stop.name })} onClick={onRemove}><X aria-hidden className="h-5 w-5" /></button>
    </li>
  );
}

export default function Plan({ itinerary, onChanged, reload }) {
  const { t } = useTranslation();
  const toast = useToast();
  const features = useFeatures();
  const [dayNumber, setDayNumber] = useState(null);
  const { tripId, days, summary, isAiGenerated } = itinerary;

  if (!days.length) {
    return (
      <Empty title={t('Nothing planned yet')} action={<Link to="/explore?view=places" className="btn btn-primary">{t('Find places')}</Link>}>
        {t('Open a place in Explore and choose "Add to trip".')}
      </Empty>
    );
  }
  const day = days.find((d) => d.day === dayNumber) || days[0];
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
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        {summary && <p className="mb-6 max-w-prose text-xl">{summary}</p>}
        <div className="mb-6 flex gap-2 overflow-x-auto p-1" role="group" aria-label={t('Days')}>
          {days.map((d) => (
            <button key={d.day} type="button" aria-pressed={d === day} onClick={() => setDayNumber(d.day)} className={`chip shrink-0 flex-col gap-0 py-1.5 leading-tight ${d === day ? 'chip-on' : ''}`}>
              <span className="font-bold">{t('Day {{n}}', { n: d.day })}</span>
              <span className="text-base">{formatDate(d.date, { weekday: 'short', day: 'numeric' })}</span>
            </button>
          ))}
        </div>
        <h2>{day.title || t('Day {{n}}', { n: day.day })}</h2>
        <p className="mb-6 text-muted">{[formatDate(day.date, { weekday: 'long', day: 'numeric', month: 'long' }), day.weatherSummary].filter(Boolean).join('. ')}</p>
        {day.activities.length ? (
          <ol className="relative before:absolute before:bottom-6 before:left-[23px] before:top-6 before:w-0 before:border-l-2 before:border-dashed before:border-ink/40">
            {day.activities.map((stop, i) => <Stop key={stop.id} stop={stop} number={i + 1} onRemove={() => remove(stop)} />)}
          </ol>
        ) : (
          <p>{t('Nothing planned for this day.')} <Link to="/explore?view=places" className="link">{t('Find places')}</Link></p>
        )}
      </div>
      <aside className="space-y-5">
        <MapView route points={day.activities.map((a, i) => ({ ...a, label: String(i + 1) }))} className="h-80" />
        {features?.ai && <ChangePlan tripId={tripId} onChanged={(next) => { onChanged(next); reload(); }} />}
        <p className="text-base text-muted">
          {isAiGenerated
            ? t('Planned with AI. Check opening hours and prices before you go.')
            : t('Built from our own guides, not by AI. Check opening hours and prices before you go.')}
        </p>
      </aside>
    </div>
  );
}
