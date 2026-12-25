import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Info, Gem, IndianRupee, Users, Calendar, RotateCcw } from 'lucide-react';
import { aiService } from '../../services/aiService';
import apiClient from '../../services/apiClient';
import { tripService } from '../../services/tripService';
import PlannerForm from '../../components/planner/PlannerForm';
import LoadingSequence from '../../components/planner/LoadingSequence';
import ItineraryDayCard from '../../components/planner/ItineraryDayCard';
import ReplanBar from '../../components/planner/ReplanBar';
import MapCanvas from '../../components/map/MapCanvas';
import { useToast } from '../../context/ToastContext';
import { formatInr, formatDateRange } from '../../utils/format';

export default function PlannerPage() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();

  const [phase, setPhase] = useState('form'); // 'form' | 'loading' | 'result'
  const [result, setResult] = useState(null); // { itinerary, tripId, usedFallback, route, startCoords, destinationCoords }
  const [activeDay, setActiveDay] = useState(1);
  const [revealCount, setRevealCount] = useState(0);
  const [replanLoading, setReplanLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handlePlan = async (payload) => {
    setPhase('loading');
    try {
      const res = await aiService.plan(payload);
      setResult(res.data);
      setActiveDay(1);
      setPhase('result');
      showToast(res.message, res.data.usedFallback ? 'info' : 'success');
    } catch (err) {
      showToast(err.message, 'error');
      setPhase('form');
    }
  };

  const handleReplan = async (instruction) => {
    if (!result?.tripId) return showToast('This trip was not saved, so it cannot be refined yet.', 'error');
    setReplanLoading(true);
    try {
      const res = await aiService.replan({ tripId: result.tripId, instruction, language: i18n.language });
      setResult((prev) => ({ ...prev, itinerary: res.data.itinerary, usedFallback: res.data.usedFallback }));
      showToast(res.message, res.data.usedFallback ? 'info' : 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setReplanLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!result?.tripId) return;
    setExporting(true);
    try {
      const res = await apiClient.get(`/trips/${result.tripId}/export/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${result.itinerary.tripTitle || 'itinerary'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast('Could not export PDF', 'error');
    } finally {
      setExporting(false);
    }
  };

  // Build map markers/route ordered: start -> destination -> day-by-day activities
  const { markers, routePath, totalSequenceSteps } = useMemo(() => {
    if (!result) return { markers: [], routePath: [], totalSequenceSteps: 0 };
    const m = [];
    if (result.startCoords) m.push({ id: 'start', lat: result.startCoords.latitude, lng: result.startCoords.longitude, label: result.itinerary.startLocation || 'Start', type: 'start' });
    if (result.destinationCoords) m.push({ id: 'destination', lat: result.destinationCoords.latitude, lng: result.destinationCoords.longitude, label: result.itinerary.destination, type: 'destination' });
    result.itinerary.days.forEach((day) => {
      day.activities.forEach((a, idx) => {
        if (a.latitude != null && a.longitude != null) {
          m.push({ id: a.id || `${day.day}-${idx}`, lat: a.latitude, lng: a.longitude, label: a.name, type: a.type, day: day.day });
        }
      });
    });
    return { markers: m, routePath: m.map((x) => ({ lat: x.lat, lng: x.lng })), totalSequenceSteps: m.length };
  }, [result]);

  // Staged reveal animation once results arrive: start point, destination, then day-by-day.
  useEffect(() => {
    if (phase !== 'result') return;
    setRevealCount(0);
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      setRevealCount(step);
      if (step >= totalSequenceSteps) clearInterval(interval);
    }, 450);
    return () => clearInterval(interval);
  }, [phase, totalSequenceSteps, result?.itinerary?.tripTitle]);

  const focusDay = (dayNumber) => {
    setActiveDay(dayNumber);
    const dayMarkerIndex = markers.findIndex((m) => m.day === dayNumber);
    if (dayMarkerIndex >= 0) setRevealCount(markers.length); // ensure all visible when jumping directly
  };

  const mapCenter = useMemo(() => {
    if (!result?.destinationCoords) return undefined;
    return { lat: result.destinationCoords.latitude, lng: result.destinationCoords.longitude };
  }, [result]);

  return (
    <div className="container-page py-12">
      <AnimatePresence mode="wait">
        {phase === 'form' && (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-2xl">
            <PlannerForm onSubmit={handlePlan} submitting={false} language={i18n.language} />
          </motion.div>
        )}

        {phase === 'loading' && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex min-h-[50vh] items-center justify-center">
            <LoadingSequence />
          </motion.div>
        )}

        {phase === 'result' && result && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">{result.itinerary.tripTitle}</h1>
                  {result.usedFallback && (
                    <span className="badge-dev"><Info className="h-3 w-3" /> {t('common.developmentMode')}: simulated AI (no GEMINI_API_KEY)</span>
                  )}
                </div>
                <p className="max-w-2xl text-sm text-slate-500">{result.itinerary.summary}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDateRange(result.itinerary.days[0]?.date, result.itinerary.days[result.itinerary.days.length - 1]?.date)}</span>
                  <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {result.itinerary.travelers} travelers</span>
                  <span className="flex items-center gap-1.5"><IndianRupee className="h-4 w-4" /> {formatInr(result.itinerary.estimatedBudget)} estimated</span>
                  <span className="flex items-center gap-1.5 text-sunset-600"><Gem className="h-4 w-4" /> {result.itinerary.days.reduce((c, d) => c + d.activities.filter((a) => a.type === 'hidden_gem').length, 0)} hidden gems</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setPhase('form')} className="btn-ghost">
                  <RotateCcw className="h-4 w-4" /> New Trip
                </button>
                <button onClick={handleExportPdf} disabled={exporting} className="btn-primary">
                  <Download className="h-4 w-4" /> {exporting ? 'Exporting...' : t('planner.exportPdf')}
                </button>
              </div>
            </div>

            <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
              {result.itinerary.days.map((d) => (
                <button
                  key={d.day}
                  onClick={() => focusDay(d.day)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${activeDay === d.day ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Day {d.day}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
              <div className="space-y-5 lg:col-span-3">
                {result.itinerary.days.map((day) => (
                  <div key={day.day} id={`day-${day.day}`}>
                    <ItineraryDayCard day={day} active={activeDay === day.day} />
                  </div>
                ))}
              </div>

              <div className="lg:col-span-2">
                <div className="sticky top-24 space-y-4">
                  <MapCanvas center={mapCenter} markers={markers} routePath={routePath} revealCount={revealCount} className="h-[520px] w-full" />
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-900" /> Start</span>
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sunset-600" /> Destination</span>
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-600" /> Popular</span>
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sunset-500" /> Hidden Gem</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <ReplanBar onSubmit={handleReplan} loading={replanLoading} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
