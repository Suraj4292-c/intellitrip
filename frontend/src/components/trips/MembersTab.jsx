import { useState } from 'react';
import { UserPlus, Mail } from 'lucide-react';
import { tripService } from '../../services/tripService';
import { useToast } from '../../context/ToastContext';

export default function MembersTab({ trip, onUpdated }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await tripService.addMember(trip.id, form);
      showToast('Traveler added to trip', 'success');
      setForm({ name: '', email: '' });
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label">Name</label>
          <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="flex-1">
          <label className="label">Email (optional)</label>
          <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <button disabled={saving} className="btn-primary">
          <UserPlus className="h-4 w-4" /> Add
        </button>
      </form>

      <div className="card divide-y divide-slate-50">
        {trip.members?.length === 0 && <p className="p-6 text-center text-sm text-slate-400">No travelers added yet — expenses will be tracked against you only.</p>}
        {trip.members?.map((m) => (
          <div key={m.id} className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">{m.name[0]}</div>
            <div>
              <p className="font-medium text-slate-800">{m.name}</p>
              {m.email && <p className="flex items-center gap-1 text-xs text-slate-400"><Mail className="h-3 w-3" /> {m.email}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
