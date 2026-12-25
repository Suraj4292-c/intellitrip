import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, MapPinPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tripService } from '../services/tripService';
import { useToast } from '../context/ToastContext';

export default function AddToTripModal({ place, onClose }) {
  const { showToast } = useToast();
  const [trips, setTrips] = useState(null);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    if (!place) return;
    tripService
      .list({ status: 'DRAFT' })
      .then((res) => setTrips(res.data.items))
      .catch(() => setTrips([]));
  }, [place]);

  if (!place) return null;

  const handleAdd = async (tripId) => {
    setSaving(tripId);
    try {
      await tripService.addPlace(tripId, { placeId: place.id });
      showToast(`${place.name} added to your trip!`, 'success');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(null);
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="card w-full max-w-sm p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-4 flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-brand-600">Add to trip</p>
              <h3 className="font-display text-lg font-bold text-slate-900">{place.name}</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
          </div>

          {trips === null && <p className="text-sm text-slate-400">Loading your trips...</p>}
          {trips?.length === 0 && (
            <div className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
              You don't have any draft trips yet.
              <Link to="/planner" className="mt-2 block font-medium text-brand-600 hover:underline">
                Plan a new trip
              </Link>
            </div>
          )}

          <div className="max-h-64 space-y-2 overflow-y-auto">
            {trips?.map((trip) => (
              <button
                key={trip.id}
                disabled={saving === trip.id}
                onClick={() => handleAdd(trip.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-left text-sm hover:border-brand-200 hover:bg-brand-50"
              >
                <span className="font-medium text-slate-700">{trip.title}</span>
                {saving === trip.id ? <span className="text-xs text-slate-400">Adding...</span> : <MapPinPlus className="h-4 w-4 text-brand-500" />}
              </button>
            ))}
          </div>

          <Link to="/planner" className="btn-ghost mt-4 w-full justify-center border border-dashed border-slate-200">
            <Plus className="h-4 w-4" /> Start a new trip instead
          </Link>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
