import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Users, IndianRupee, Download, Ticket } from 'lucide-react';
import { tripService } from '../../services/tripService';
import apiClient from '../../services/apiClient';
import ItineraryDayCard from '../../components/planner/ItineraryDayCard';
import MapCanvas from '../../components/map/MapCanvas';
import ExpensesTab from '../../components/trips/ExpensesTab';
import MembersTab from '../../components/trips/MembersTab';
import PageLoader from '../../components/common/PageLoader';
import ErrorState from '../../components/common/ErrorState';
import { useToast } from '../../context/ToastContext';
import { formatDateRange, formatInr } from '../../utils/format';

const TABS = ['Itinerary', 'Expenses', 'Travelers'];

export default function TripDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('Itinerary');

  const load = () => {
    tripService.getById(id).then((res) => setData(res.data)).catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const markers = useMemo(() => {
    if (!data) return [];
    return data.itinerary.days.flatMap((day) =>
      day.activities.filter((a) => a.latitude != null).map((a) => ({ id: a.id, lat: a.latitude, lng: a.longitude, label: a.name, type: a.type, day: day.day }))
    );
  }, [data]);

  const handleExportPdf = async () => {
    try {
      const res = await apiClient.get(`/trips/${id}/export/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.trip.title}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      showToast('Could not export PDF', 'error');
    }
  };

  if (error) return <div className="container-page py-16"><ErrorState message={error} /></div>;
  if (!data) return <PageLoader />;

  const { trip, itinerary } = data;

  return (
    <div className="container-page py-12">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">{trip.title}</h1>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDateRange(trip.startDate, trip.endDate)}</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {trip.travelers} travelers</span>
            <span className="flex items-center gap-1.5"><IndianRupee className="h-4 w-4" /> {formatInr(trip.estimatedBudgetInr || trip.budgetInr)}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/bookings/search?destination=${encodeURIComponent(trip.destination?.name || trip.title)}&tripId=${trip.id}`} className="btn-secondary">
            <Ticket className="h-4 w-4" /> Book for this trip
          </Link>
          <button onClick={handleExportPdf} className="btn-primary"><Download className="h-4 w-4" /> Export PDF</button>
        </div>
      </div>

      <div className="mb-6 flex gap-2 border-b border-slate-100">
        {TABS.map((tName) => (
          <button
            key={tName}
            onClick={() => setTab(tName)}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${tab === tName ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            {tName}
          </button>
        ))}
      </div>

      {tab === 'Itinerary' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-3">
            {itinerary.days.length === 0 && <p className="text-sm text-slate-400">No itinerary items yet. Use the AI Planner to generate one, or add places from Explore.</p>}
            {itinerary.days.map((day) => <ItineraryDayCard key={day.day} day={day} active />)}
          </div>
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <MapCanvas markers={markers} routePath={markers.map((m) => ({ lat: m.lat, lng: m.lng }))} className="h-[520px] w-full" />
            </div>
          </div>
        </div>
      )}

      {tab === 'Expenses' && <ExpensesTab trip={trip} />}
      {tab === 'Travelers' && <MembersTab trip={trip} onUpdated={load} />}
    </div>
  );
}
