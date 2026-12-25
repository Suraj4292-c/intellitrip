import { useEffect, useState } from 'react';
import { Users, Briefcase, Ticket, Sparkles, IndianRupee, MapPin } from 'lucide-react';
import { adminService } from '../../services/userService';
import { formatInr } from '../../utils/format';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminService.analytics().then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="skeleton h-64 w-full" />;

  const cards = [
    { label: 'Total Users', value: data.userCount, icon: Users },
    { label: 'Total Trips', value: data.tripCount, icon: Briefcase },
    { label: 'AI-Generated Trips', value: data.aiTripCount, icon: Sparkles },
    { label: 'Total Bookings', value: data.bookingCount, icon: Ticket },
    { label: 'Destinations', value: data.destinationCount, icon: MapPin },
    { label: 'Confirmed Revenue', value: formatInr(data.confirmedBookingRevenueInr), icon: IndianRupee },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-slate-900">Admin Overview</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <c.icon className="mb-2 h-4 w-4 text-brand-600" />
            <p className="font-display text-xl font-bold text-slate-900">{c.value}</p>
            <p className="text-xs text-slate-400">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-3 font-semibold text-slate-900">Bookings by Category</h3>
          <div className="space-y-2">
            {data.bookingsByCategory.map((b) => <BarRow key={b.category} label={b.category} value={b.count} max={data.bookingCount} />)}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="mb-3 font-semibold text-slate-900">Bookings by Status</h3>
          <div className="space-y-2">
            {data.bookingsByStatus.map((b) => <BarRow key={b.status} label={b.status} value={b.count} max={data.bookingCount} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function BarRow({ label, value, max }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-slate-500"><span>{label}</span><span>{value}</span></div>
      <div className="h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
