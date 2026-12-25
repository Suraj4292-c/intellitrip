import { useState } from 'react';
import { CheckCircle2, Circle, IndianRupee, Plus, Trash2, Users, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../components/Toast';
import { Button, Choices, Field, FormError, LoadError, Loading } from '../../components/ui';
import { api } from '../../lib/api';
import { formatDate, formatInr, localDay } from '../../lib/format';
import { useAction, useFetch, useValues } from '../../lib/hooks';

const CATEGORIES = [['FOOD', 'Food'], ['HOTEL', 'Hotel'], ['TRANSPORT', 'Transport'], ['ACTIVITIES', 'Activities'], ['SHOPPING', 'Shopping'], ['OTHER', 'Other']];
const categoryLabel = (key) => CATEGORIES.find(([k]) => k === key)[1];

function AddExpense({ trip, onAdded }) {
  const { t } = useTranslation();
  const people = [['me', t('You')], ...trip.members.map((m) => [m.id, m.name])];
  const { values, set, bind } = useValues({ title: '', amountInr: '', category: 'FOOD', spentAt: localDay(), paidBy: 'me', splitBetween: people.map(([id]) => id) });
  const add = useAction(async () => {
    await api.post('/expenses', { ...values, tripId: trip.id, amountInr: Number(values.amountInr) });
    onAdded();
  });
  return (
    <form noValidate className="card space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); add.run(); }}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field className="sm:col-span-2" label={t('Title')} error={add.fields.title}><input {...bind('title')} maxLength={120} placeholder={t('Dinner at the beach')} /></Field>
        <Field label={t('Amount (₹)')} error={add.fields.amountInr}><input type="number" min="1" inputMode="numeric" {...bind('amountInr')} /></Field>
      </div>
      <Choices legend={t('Category')} options={CATEGORIES} value={values.category} onChange={(category) => set({ category })} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label={t('Date')} error={add.fields.spentAt}><input type="date" {...bind('spentAt')} /></Field>
        {people.length > 1 && (
          <Field label={t('Paid by')}>
            <select {...bind('paidBy')}>{people.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
          </Field>
        )}
      </div>
      {people.length > 1 && <Choices multiple legend={t('Split equally between')} options={people} value={values.splitBetween} onChange={(splitBetween) => set({ splitBetween })} />}
      <FormError error={add.error} shown={['title', 'amountInr', 'spentAt']} />
      <Button type="submit" busy={add.busy} className="w-full sm:w-auto">{t('Save Expense')}</Button>
    </form>
  );
}

function SummaryCard({ icon: Icon, label, value, danger }) {
  return (
    <div className="card p-4">
      <Icon aria-hidden className={`mb-2 h-4 w-4 ${danger ? 'text-rose-500' : 'text-brand-600'}`} />
      <p className={`font-display text-lg font-bold ${danger ? 'text-rose-600' : ''}`}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function Balances({ people }) {
  const { t } = useTranslation();
  if (people.length < 2) return null;
  return (
    <section className="card p-5">
      <h2 className="mb-2 font-semibold">{t('Who owes what')}</h2>
      <ul className="divide-y divide-slate-100 text-sm">
        {people.map((p) => (
          <li key={p.id} className="flex items-baseline justify-between gap-4 py-2">
            <span>{p.name || t('You')}</span>
            <span className={`font-semibold tabular-nums ${p.balanceInr < 0 ? 'text-rose-600' : p.balanceInr > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
              {p.balanceInr < 0 && t('owes {{amount}}', { amount: formatInr(-p.balanceInr) })}
              {p.balanceInr > 0 && t('gets back {{amount}}', { amount: formatInr(p.balanceInr) })}
              {p.balanceInr === 0 && t('settled')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ByCategory({ byCategory, total }) {
  const { t } = useTranslation();
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-semibold">{t('Spending by category')}</h2>
      <ul className="space-y-3">
        {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([key, amount]) => (
          <li key={key}>
            <p className="mb-1 flex justify-between text-xs text-slate-500"><span>{t(categoryLabel(key))}</span><span className="tabular-nums">{formatInr(amount)}</span></p>
            <div aria-hidden className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(amount / total) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Split({ split, isPayer, onToggle }) {
  const { t } = useTranslation();
  const label = `${split.tripMember?.name || t('You')}: ${formatInr(split.shareAmountInr)}`;
  if (isPayer) return <span className="rounded-full bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500">{label}</span>;
  const Icon = split.isSettled ? CheckCircle2 : Circle;
  return (
    <button type="button" aria-pressed={split.isSettled} onClick={onToggle} className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs ${split.isSettled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
      <Icon aria-hidden className="h-3 w-3" /> {label} {split.isSettled ? t('(paid back)') : t('(to pay back)')}
    </button>
  );
}

export default function Expenses({ trip }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const list = useFetch(`/expenses/trip/${trip.id}`);
  const summary = useFetch(`/expenses/trip/${trip.id}/summary`);
  const reload = () => { list.reload(); summary.reload(); };
  const act = async (request, message) => {
    try {
      await request();
      reload();
      if (message) toast(message);
    } catch (err) {
      toast(err.message, { error: true });
    }
  };

  if (list.loading || summary.loading) return <Loading />;
  if (list.error || summary.error) return <LoadError error={list.error || summary.error} onRetry={reload} />;
  const { items } = list.data;
  const { totalSpentInr, budgetInr, remainingBudgetInr, byCategory, people } = summary.data;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard icon={IndianRupee} label={t('Total Spent')} value={formatInr(totalSpentInr)} />
        <SummaryCard icon={Wallet} label={t('Budget')} value={budgetInr != null ? formatInr(budgetInr) : t('Not set')} />
        <SummaryCard icon={Wallet} label={remainingBudgetInr < 0 ? t('Over budget') : t('Remaining')} value={remainingBudgetInr != null ? formatInr(Math.abs(remainingBudgetInr)) : t('Not set')} danger={remainingBudgetInr < 0} />
        <SummaryCard icon={Users} label={t('Expenses Logged')} value={items.length} />
      </div>

      <div className="flex justify-end">
        <Button aria-expanded={adding} onClick={() => setAdding(!adding)}><Plus aria-hidden className="h-4 w-4" /> {t('Add Expense')}</Button>
      </div>
      {adding && <AddExpense trip={trip} onAdded={() => { setAdding(false); toast('Expense added'); reload(); }} />}

      {items.length === 0 ? (
        <p className="card p-6 text-center text-sm text-slate-500">{trip.members.length ? t('No expenses logged yet.') : t('No expenses logged yet. To split costs, first add your friends under Travelers.')}</p>
      ) : (
        <>
          <ul className="card divide-y divide-slate-100">
            {items.map((e) => (
              <li key={e.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-medium">{e.title}</h3>
                    <p className="text-xs text-slate-500">{[t(categoryLabel(e.category)), formatDate(e.spentAt), t('Paid by {{name}}', { name: e.paidByMember?.name || t('You') })].join(' · ')}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold tabular-nums text-brand-700">{formatInr(e.amountInr)}</span>
                    <button type="button" className="icon-btn hover:text-rose-500" aria-label={t('Delete {{name}}', { name: e.title })} onClick={() => act(() => api.delete(`/expenses/${e.id}`), 'Expense deleted')}><Trash2 aria-hidden className="h-4 w-4" /></button>
                  </div>
                </div>
                {(e.splits.length > 1 || !e.splits[0]?.isSettled) && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {e.splits.map((s) => (
                      <li key={s.id}>
                        <Split split={s} isPayer={(s.tripMemberId || null) === (e.paidByMemberId || null)} onToggle={() => act(() => api.patch(`/expenses/splits/${s.id}`, { isSettled: !s.isSettled }))} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Balances people={people} />
            <ByCategory byCategory={byCategory} total={totalSpentInr} />
          </div>
        </>
      )}
    </div>
  );
}
