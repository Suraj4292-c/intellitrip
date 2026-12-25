import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plane, Hotel, Car, Ticket, Search, Info, IndianRupee } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { useToast } from '../../context/ToastContext';
import { formatInr } from '../../utils/format';
import { SkeletonGrid } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';

const CATEGORIES = [
  { key: 'FLIGHT', label: 'Flights', icon: Plane },
  { key: 'HOTEL', label: 'Hotels', icon: Hotel },
  { key: 'CAB', label: 'Cabs', icon: Car },
  { key: 'EXPERIENCE', label: 'Experiences', icon: Ticket },
];

export default function BookingSearchPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get('tripId') || undefined;

  const [category, setCategory] = useState('FLIGHT');
  const [form, setForm] = useState({
    origin: '', destination: searchParams.get('destination') || '', departureDate: '', checkIn: '', checkOut: '',
    pickup: '', drop: '', adults: 1, guests: 2,
  });
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(null);

  const search = async (e) => {
    e.preventDefault();
    setSearching(true);
    setResults(null);
    try {
      const payload = { category, adults: Number(form.adults), guests: Number(form.guests) };
      if (category === 'FLIGHT') Object.assign(payload, { origin: form.origin, destination: form.destination, departureDate: form.departureDate });
      if (category === 'HOTEL') Object.assign(payload, { destination: form.destination, checkIn: form.checkIn, checkOut: form.checkOut });
      if (category === 'CAB') Object.assign(payload, { pickup: form.pickup, drop: form.drop });
      if (category === 'EXPERIENCE') Object.assign(payload, { destinationId: form.destinationId });

      const res = await bookingService.search(payload);
      setResults(res.data);
      if (res.data.provider === 'mock') showToast(res.message, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSearching(false);
    }
  };

  const selectResult = async (selectedResult) => {
    setCreating(selectedResult.id);
    try {
      const res = await bookingService.create({ tripId, category, provider: selectedResult.provider, selectedResult, quantity: 1 });
      navigate(`/bookings/${res.data.booking.id}/pay`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCreating(null);
    }
  };

  return (
    <div className="container-page py-12">
      <h1 className="mb-2 font-display text-3xl font-bold text-slate-900">Book Your Trip</h1>
      <p className="mb-8 text-slate-500">Search flights, hotels, cabs and experiences through IntelliTrip's provider network.</p>

      <div className="mb-6 flex gap-2 overflow-x-auto">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => { setCategory(c.key); setResults(null); }}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${category === c.key ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
            <c.icon className="h-4 w-4" /> {c.label}
          </button>
        ))}
      </div>

      <form onSubmit={search} className="card mb-8 grid grid-cols-1 gap-4 p-5 sm:grid-cols-4">
        {category === 'FLIGHT' && (
          <>
            <Field label="From (city/airport code)"><input required className="input" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} placeholder="DEL" /></Field>
            <Field label="To"><input required className="input" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="GOI" /></Field>
            <Field label="Departure Date"><input required type="date" className="input" value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} /></Field>
            <Field label="Travelers"><input type="number" min={1} className="input" value={form.adults} onChange={(e) => setForm({ ...form, adults: e.target.value })} /></Field>
          </>
        )}
        {category === 'HOTEL' && (
          <>
            <Field label="Destination"><input required className="input" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} /></Field>
            <Field label="Check-in"><input required type="date" className="input" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /></Field>
            <Field label="Check-out"><input required type="date" className="input" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} /></Field>
            <Field label="Guests"><input type="number" min={1} className="input" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} /></Field>
          </>
        )}
        {category === 'CAB' && (
          <>
            <Field label="Pickup"><input required className="input" value={form.pickup} onChange={(e) => setForm({ ...form, pickup: e.target.value })} /></Field>
            <Field label="Drop"><input required className="input" value={form.drop} onChange={(e) => setForm({ ...form, drop: e.target.value })} /></Field>
          </>
        )}
        {category === 'EXPERIENCE' && (
          <Field label="Destination name"><input required className="input" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} /></Field>
        )}
        <div className="flex items-end">
          <button disabled={searching} className="btn-primary w-full">
            <Search className="h-4 w-4" /> {searching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {searching && <SkeletonGrid count={4} />}

      {results?.provider === 'mock' && (
        <div className="badge-dev mb-4"><Info className="h-3.5 w-3.5" /> Development Mode: simulated results (no live provider configured for this category)</div>
      )}

      {results && results.results.length === 0 && <EmptyState title="No results found" description="Try different search criteria." />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {results?.results.map((r) => (
          <div key={r.id} className="card flex items-center justify-between p-5">
            <div>
              <p className="font-semibold text-slate-900">{r.airline || r.name || `${r.vehicleType} Cab`}</p>
              <p className="text-xs text-slate-500">
                {r.flightNumber && `${r.flightNumber} · `}
                {r.origin && `${r.origin} → ${r.destination} · `}
                {r.departureTime && new Date(r.departureTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                {r.starRating && `${r.starRating}★ · ${r.nights} nights`}
                {r.estimatedDistanceKm && `${r.estimatedDistanceKm} km · ETA ${r.etaMinutes} min`}
                {r.durationHours && `${r.durationHours}h experience`}
              </p>
            </div>
            <div className="text-right">
              <p className="flex items-center justify-end gap-1 font-display text-lg font-bold text-brand-700">
                <IndianRupee className="h-4 w-4" /> {formatInr(r.priceInr || r.totalPriceInr)}
              </p>
              <button onClick={() => selectResult(r)} disabled={creating === r.id} className="btn-primary mt-2 !px-4 !py-2 text-xs">
                {creating === r.id ? 'Booking...' : 'Select'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
