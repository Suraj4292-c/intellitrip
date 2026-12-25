import { useEffect, useState } from 'react';
import { adminService } from '../../services/userService';
import { formatDateRange } from '../../utils/format';

export default function AdminTripsPage() {
  const [trips, setTrips] = useState(null);

  useEffect(() => {
    adminService.listTrips({ limit: 50 }).then((res) => setTrips(res.data.items));
  }, []);

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-slate-900">Trips</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">AI?</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {trips?.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium text-slate-800">{t.title}</td>
                <td className="px-4 py-3 text-slate-500">{t.user.fullName}</td>
                <td className="px-4 py-3 text-slate-500">{t.destination?.name || '-'}</td>
                <td className="px-4 py-3 text-xs text-slate-400">{formatDateRange(t.startDate, t.endDate)}</td>
                <td className="px-4 py-3"><span className="badge bg-slate-100 text-slate-600">{t.status}</span></td>
                <td className="px-4 py-3">{t.isAiGenerated ? '✨' : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
