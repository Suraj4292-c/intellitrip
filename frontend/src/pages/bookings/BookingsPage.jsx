import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane, Hotel, Car, Ticket, Search } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonGrid } from '../../components/common/Skeleton';
import { formatInr, formatDate } from '../../utils/format';

const ICONS = { FLIGHT: Plane, HOTEL: Hotel, CAB: Car, EXPERIENCE: Ticket };
const STATUS_COLORS = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-emerald-100 text-emerald-700',
  FAILED: 'bg-rose-100 text-rose-700',
  CANCELLED: 'bg-slate-100 text-slate-600',
  COMPLETED: 'bg-violet-100 text-violet-700',
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    bookingService.list().then((res) => setBookings(res.data.items)).catch(() => setBookings([]));
  }, []);

  return (
    <div className="container-page py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Bookings</h1>
          <p className="mt-1 text-slate-500">Flights, hotels, cabs and experiences you've booked.</p>
        </div>
        <Link to="/bookings/search" className="btn-primary"><Search className="h-4 w-4" /> New Booking</Link>
      </div>

      {bookings === null && <SkeletonGrid count={4} />}
      {bookings?.length === 0 && (
        <EmptyState icon={Ticket} title="No bookings yet" description="Search flights, hotels, cabs or experiences to get started." action={<Link to="/bookings/search" className="btn-primary">Search Bookings</Link>} />
      )}

      <div className="space-y-4">
        {bookings?.map((b) => {
          const Icon = ICONS[b.category] || Ticket;
          return (
            <div key={b.id} className="card flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></span>
                <div>
                  <p className="font-medium text-slate-900">{b.items?.[0]?.name || b.category}</p>
                  <p className="text-xs text-slate-400">{b.provider === 'mock' ? 'Development Mode booking' : b.provider} · {formatDate(b.createdAt)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-slate-900">{formatInr(b.totalAmountInr)}</p>
                <span className={`badge mt-1 ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                {b.status === 'PENDING' && (
                  <Link to={`/bookings/${b.id}/pay`} className="mt-1 block text-xs font-medium text-brand-600 hover:underline">Complete Payment</Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
