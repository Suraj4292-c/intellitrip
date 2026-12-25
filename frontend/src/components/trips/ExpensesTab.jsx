import { useEffect, useState } from 'react';
import { Plus, IndianRupee, Users, Wallet, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { expenseService } from '../../services/expenseService';
import { useToast } from '../../context/ToastContext';
import { formatInr } from '../../utils/format';

const CATEGORIES = ['HOTEL', 'FOOD', 'TRANSPORT', 'ACTIVITIES', 'SHOPPING', 'OTHER'];

export default function ExpensesTab({ trip }) {
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState(null);
  const [summary, setSummary] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'FOOD', amountInr: '', splitMemberIds: [] });
  const [saving, setSaving] = useState(false);

  const load = () => {
    expenseService.listForTrip(trip.id).then((res) => setExpenses(res.data.items));
    expenseService.summary(trip.id).then((res) => setSummary(res.data));
  };

  useEffect(() => { load(); }, [trip.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMember = (id) => {
    setForm((f) => ({ ...f, splitMemberIds: f.splitMemberIds.includes(id) ? f.splitMemberIds.filter((m) => m !== id) : [...f.splitMemberIds, id] }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await expenseService.create({
        tripId: trip.id,
        title: form.title,
        category: form.category,
        amountInr: Number(form.amountInr),
        splitType: 'EQUAL',
        splitMemberIds: form.splitMemberIds,
      });
      showToast('Expense added', 'success');
      setForm({ title: '', category: 'FOOD', amountInr: '', splitMemberIds: [] });
      setShowForm(false);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await expenseService.remove(id);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleSettle = async (splitId, current) => {
    try {
      await expenseService.settleSplit(splitId, !current);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <SummaryCard icon={IndianRupee} label="Total Spent" value={formatInr(summary.totalSpentInr)} />
          <SummaryCard icon={Wallet} label="Budget" value={summary.budgetInr ? formatInr(summary.budgetInr) : '—'} />
          <SummaryCard
            icon={Wallet}
            label="Remaining"
            value={summary.remainingBudgetInr != null ? formatInr(summary.remainingBudgetInr) : '—'}
            danger={summary.isOverBudget}
          />
          <SummaryCard icon={Users} label="Expenses Logged" value={summary.expenseCount} />
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Expense
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label">Title</label>
              <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Dinner at beach shack" />
            </div>
            <div>
              <label className="label">Amount (₹)</label>
              <input required type="number" min={1} className="input" value={form.amountInr} onChange={(e) => setForm({ ...form, amountInr: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button type="button" key={c} onClick={() => setForm({ ...form, category: c })} className={`rounded-full px-3 py-1.5 text-xs font-medium ${form.category === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          {trip.members?.length > 0 && (
            <div>
              <label className="label">Split equally between</label>
              <div className="flex flex-wrap gap-2">
                {trip.members.map((m) => (
                  <button type="button" key={m.id} onClick={() => toggleMember(m.id)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${form.splitMemberIds.includes(m.id) ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
            {saving ? 'Saving...' : 'Save Expense'}
          </button>
        </form>
      )}

      <div className="card divide-y divide-slate-50">
        {expenses?.length === 0 && <p className="p-6 text-center text-sm text-slate-400">No expenses logged yet.</p>}
        {expenses?.map((exp) => (
          <div key={exp.id} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-slate-900">{exp.title}</p>
                <p className="text-xs text-slate-400">{exp.category} · Paid by {exp.paidBy?.fullName || 'You'}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-brand-700">{formatInr(exp.amountInr)}</span>
                <button onClick={() => remove(exp.id)} className="text-slate-300 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            {exp.splits?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {exp.splits.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => toggleSettle(s.id, s.isSettled)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] ${s.isSettled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}
                  >
                    {s.isSettled ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3" />}
                    {s.tripMember?.name || s.user?.fullName || 'Member'}: {formatInr(s.shareAmountInr)}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, danger }) {
  return (
    <div className="card p-4">
      <Icon className={`mb-2 h-4 w-4 ${danger ? 'text-rose-500' : 'text-brand-600'}`} />
      <p className={`font-display text-lg font-bold ${danger ? 'text-rose-600' : 'text-slate-900'}`}>{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}
