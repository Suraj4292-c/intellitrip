import { useEffect, useState } from 'react';
import { Plus, Trash2, MapPin } from 'lucide-react';
import { destinationService } from '../../services/destinationService';
import { adminService } from '../../services/userService';
import { useToast } from '../../context/ToastContext';

const emptyDestination = { name: '', slug: '', state: '', description: '', latitude: '', longitude: '', avgDailyBudgetInr: '', bestSeason: '' };

export default function AdminPlacesPage() {
  const { showToast } = useToast();
  const [destinations, setDestinations] = useState(null);
  const [form, setForm] = useState(emptyDestination);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => destinationService.list({ limit: 50 }).then((res) => setDestinations(res.data.items));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.upsertDestination({
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        avgDailyBudgetInr: form.avgDailyBudgetInr ? Number(form.avgDailyBudgetInr) : undefined,
        slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
      });
      showToast('Destination saved', 'success');
      setForm(emptyDestination);
      setShowForm(false);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this destination and all its places?')) return;
    try {
      await adminService.deleteDestination(id);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-slate-900">Destinations & Places</h1>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary"><Plus className="h-4 w-4" /> New Destination</button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card mb-6 grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
          <input required className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Slug (optional)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          <input className="input" placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <input required type="number" step="any" className="input" placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
          <input required type="number" step="any" className="input" placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
          <input type="number" className="input" placeholder="Avg daily budget (INR)" value={form.avgDailyBudgetInr} onChange={(e) => setForm({ ...form, avgDailyBudgetInr: e.target.value })} />
          <input className="input sm:col-span-3" placeholder="Best season" value={form.bestSeason} onChange={(e) => setForm({ ...form, bestSeason: e.target.value })} />
          <textarea required className="input sm:col-span-3" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button disabled={saving} className="btn-primary sm:col-span-3">{saving ? 'Saving...' : 'Save Destination'}</button>
        </form>
      )}

      <div className="card divide-y divide-slate-50">
        {destinations?.map((d) => (
          <div key={d.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-brand-500" />
              <div>
                <p className="font-medium text-slate-800">{d.name}</p>
                <p className="text-xs text-slate-400">{d.state} · {d._count?.places ?? 0} places</p>
              </div>
            </div>
            <button onClick={() => remove(d.id)} className="text-slate-300 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-400">Individual places can be added directly via the API (POST /api/admin/places) or through Prisma Studio for bulk curation.</p>
    </div>
  );
}
