import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, MapPin, Calendar, Users, Trash2 } from 'lucide-react';
import { tripService } from '../../services/tripService';
import { SkeletonGrid } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { formatDateRange } from '../../utils/format';

const STATUS_COLORS = {
  DRAFT: 'bg-slate-100 text-slate-600',
  PLANNED: 'bg-brand-100 text-brand-700',
  ONGOING: 'bg-emerald-100 text-emerald-700',
  COMPLETED: 'bg-violet-100 text-violet-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
};

export default function TripsListPage() {
  const { showToast } = useToast();
  const [trips, setTrips] = useState(null);

  const load = () => tripService.list().then((res) => setTrips(res.data.items)).catch(() => setTrips([]));

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this trip? This cannot be undone.')) return;
    try {
      await tripService.remove(id);
      setTrips((prev) => prev.filter((t) => t.id !== id));
      showToast('Trip deleted', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="container-page py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">My Trips</h1>
          <p className="mt-1 text-slate-500">All your AI-planned and manually created trips in one place.</p>
        </div>
        <Link to="/planner" className="btn-primary">
          <Plus className="h-4 w-4" /> Plan a New Trip
        </Link>
      </div>

      {trips === null && <SkeletonGrid count={6} />}
      {trips?.length === 0 && (
        <EmptyState
          icon={MapPin}
          title="No trips yet"
          description="Start with the AI Planner to generate your first personalized itinerary."
          action={<Link to="/planner" className="btn-primary">Plan My Trip</Link>}
        />
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {trips?.map((trip, i) => (
          <motion.div key={trip.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card group relative overflow-hidden p-5">
            <button onClick={() => handleDelete(trip.id)} className="absolute right-4 top-4 text-slate-300 hover:text-rose-500">
              <Trash2 className="h-4 w-4" />
            </button>
            <span className={`badge mb-3 ${STATUS_COLORS[trip.status]}`}>{trip.status}</span>
            <Link to={`/trips/${trip.id}`}>
              <h3 className="mb-1 font-display text-lg font-bold text-slate-900 hover:text-brand-700">{trip.title}</h3>
            </Link>
            <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-3.5 w-3.5" /> {trip.destination?.name || 'Custom destination'}
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDateRange(trip.startDate, trip.endDate)}</span>
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {trip.travelers}</span>
            </div>
            <div className="mt-4 flex gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span>{trip._count?.days || 0} days planned</span>
              <span>{trip._count?.bookings || 0} bookings</span>
              <span>{trip._count?.expenses || 0} expenses</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
