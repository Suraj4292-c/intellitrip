import { useEffect, useState } from 'react';
import { adminService } from '../../services/userService';
import { useToast } from '../../context/ToastContext';
import { formatInr } from '../../utils/format';

const STATUSES = ['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED', 'COMPLETED'];

export default function AdminBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState(null);

  const load = () => adminService.listBookings({ limit: 50 }).then((res) => setBookings(res.data.items));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await adminService.updateBookingStatus(id, status);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-slate-900">Bookings</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {bookings?.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium text-slate-800">{b.items?.[0]?.name}</td>
                <td className="px-4 py-3 text-slate-500">{b.user.fullName}</td>
                <td className="px-4 py-3"><span className="badge bg-slate-100 text-slate-600">{b.category}</span></td>
                <td className="px-4 py-3">{formatInr(b.totalAmountInr)}</td>
                <td className="px-4 py-3">
                  <select value={b.status} onChange={(e) => updateStatus(b.id, e.target.value)} className="input !w-auto !py-1.5 text-xs">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
