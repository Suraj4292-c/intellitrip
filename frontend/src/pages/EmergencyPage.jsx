import { useEffect, useState } from 'react';
import { Phone, Plus, Trash2, ShieldAlert, Hospital, Siren, Info, MapPin } from 'lucide-react';
import { emergencyService } from '../services/emergencyService';
import { useToast } from '../context/ToastContext';

export default function EmergencyPage() {
  const { showToast } = useToast();
  const [contacts, setContacts] = useState(null);
  const [helplines, setHelplines] = useState([]);
  const [form, setForm] = useState({ name: '', relation: '', phone: '', isPrimary: false });
  const [showForm, setShowForm] = useState(false);
  const [nearby, setNearby] = useState(null);
  const [locating, setLocating] = useState(false);

  const load = () => {
    emergencyService.listContacts().then((res) => {
      setContacts(res.data.items);
      setHelplines(res.data.nationalHelplines);
    });
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await emergencyService.createContact(form);
      showToast('Emergency contact added', 'success');
      setForm({ name: '', relation: '', phone: '', isPrimary: false });
      setShowForm(false);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const remove = async (id) => {
    await emergencyService.removeContact(id);
    load();
  };

  const findNearby = () => {
    if (!navigator.geolocation) return showToast('Geolocation is not available in this browser.', 'error');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await emergencyService.nearby(pos.coords.latitude, pos.coords.longitude);
          setNearby(res.data);
          if (res.data.hospitals.length === 0) showToast(res.message, 'info');
        } catch (err) {
          showToast(err.message, 'error');
        } finally {
          setLocating(false);
        }
      },
      () => { showToast('Could not get your location.', 'error'); setLocating(false); }
    );
  };

  return (
    <div className="container-page py-12">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600"><ShieldAlert className="h-5 w-5" /></span>
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Emergency & Safety</h1>
          <p className="text-slate-500">Keep contacts and services handy while you travel.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="mb-3 font-semibold text-slate-900">National Helplines (India)</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {helplines.map((h) => (
                <a key={h.phone} href={`tel:${h.phone}`} className="card flex flex-col items-center gap-1 p-4 text-center hover:border-rose-200">
                  <Siren className="h-5 w-5 text-rose-500" />
                  <p className="text-sm font-semibold text-slate-800">{h.phone}</p>
                  <p className="text-[11px] text-slate-500">{h.name}</p>
                </a>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Your Emergency Contacts</h2>
              <button onClick={() => setShowForm((s) => !s)} className="btn-secondary !px-3 !py-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Add Contact</button>
            </div>

            {showForm && (
              <form onSubmit={submit} className="card mb-4 grid grid-cols-1 gap-3 p-4 sm:grid-cols-4">
                <input required className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className="input" placeholder="Relation" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} />
                <input required className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <button className="btn-primary">Save</button>
              </form>
            )}

            <div className="card divide-y divide-slate-50">
              {contacts?.length === 0 && <p className="p-6 text-center text-sm text-slate-400">No emergency contacts added yet.</p>}
              {contacts?.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-slate-800">{c.name} {c.isPrimary && <span className="badge-popular ml-1">Primary</span>}</p>
                    <p className="text-xs text-slate-400">{c.relation}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-sm font-medium text-brand-600"><Phone className="h-3.5 w-3.5" /> {c.phone}</a>
                    <button onClick={() => remove(c.id)} className="text-slate-300 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div>
          <div className="card p-5">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-900"><Hospital className="h-4 w-4 text-brand-600" /> Nearby Services</h3>
            <p className="mb-3 text-xs text-slate-500">Find hospitals and police stations near your current location.</p>
            <button onClick={findNearby} disabled={locating} className="btn-primary w-full">
              <MapPin className="h-4 w-4" /> {locating ? 'Locating...' : 'Find Nearby Services'}
            </button>

            {nearby && (
              <div className="mt-4 space-y-3">
                {nearby.hospitals?.length === 0 && nearby.police?.length === 0 && (
                  <p className="badge-dev w-full justify-center py-2"><Info className="h-3 w-3" /> No live data (Maps API not configured)</p>
                )}
                {nearby.hospitals?.map((h) => (
                  <div key={h.placeId} className="rounded-lg bg-slate-50 p-3 text-xs">
                    <p className="font-medium text-slate-700">{h.name}</p>
                    <p className="text-slate-400">{h.address}</p>
                  </div>
                ))}
                {nearby.police?.map((h) => (
                  <div key={h.placeId} className="rounded-lg bg-slate-50 p-3 text-xs">
                    <p className="font-medium text-slate-700">{h.name}</p>
                    <p className="text-slate-400">{h.address}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
