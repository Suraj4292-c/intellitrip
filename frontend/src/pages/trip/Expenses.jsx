import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../components/Toast';
import { Button, Choices, Dialog, Empty, Field, FormError, LoadError, Loading } from '../../components/ui';
import { api } from '../../lib/api';
import { formatDate, formatInr, localDay } from '../../lib/format';
import { useAction, useFetch, useValues } from '../../lib/hooks';

const CATEGORIES = [['FOOD', 'Food'], ['HOTEL', 'Stay'], ['TRANSPORT', 'Transport'], ['ACTIVITIES', 'Activities'], ['SHOPPING', 'Shopping'], ['OTHER', 'Other']];
const categoryLabel = (key) => CATEGORIES.find(([k]) => k === key)[1];

function AddExpense({ trip, onAdded, onClose }) {
  const { t } = useTranslation();
  const people = [['me', t('You')], ...trip.members.map((m) => [m.id, m.name])];
  const { values, set, bind } = useValues({ title: '', amountInr: '', category: 'FOOD', spentAt: localDay(), paidBy: 'me', splitBetween: people.map(([id]) => id) });
  const add = useAction(async () => {
    await api.post('/expenses', { ...values, tripId: trip.id, amountInr: Number(values.amountInr) });
    onAdded();
    onClose();
  });
  return (
    <Dialog title={t('Add an expense')} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); add.run(); }}>
        <Field label={t('What was it for?')} error={add.fields.title}><input {...bind('title')} maxLength={120} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('Amount in ₹')} error={add.fields.amountInr}><input type="number" min="1" inputMode="numeric" {...bind('amountInr')} /></Field>
          <Field label={t('Date')} error={add.fields.spentAt}><input type="date" {...bind('spentAt')} /></Field>
          <Field label={t('Category')}>
            <select {...bind('category')}>{CATEGORIES.map(([v, label]) => <option key={v} value={v}>{t(label)}</option>)}</select>
          </Field>
          <Field label={t('Paid by')}>
            <select {...bind('paidBy')}>{people.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
          </Field>
        </div>
        {people.length > 1 && <Choices multiple legend={t('Split equally between')} options={people} value={values.splitBetween} onChange={(splitBetween) => set({ splitBetween })} />}
        <FormError error={add.error} shown={['title', 'amountInr', 'spentAt']} />
        <Button type="submit" busy={add.busy}>{t('Add expense')}</Button>
      </form>
    </Dialog>
  );
}

function Balances({ people }) {
  const { t } = useTranslation();
  if (people.length < 2) return null;
  return (
    <section className="panel p-5">
      <h2 className="mb-3 text-xl">{t('Who owes what')}</h2>
      <ul className="divide-y divide-line">
        {people.map((p) => (
          <li key={p.id} className="flex items-baseline justify-between gap-4 py-2">
            <span>{p.name || t('You')}</span>
            <span className={`font-semibold tabular-nums ${p.balanceInr < 0 ? 'text-danger' : p.balanceInr > 0 ? 'text-board' : 'text-muted'}`}>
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

function Totals({ summary }) {
  const { t } = useTranslation();
  const { totalSpentInr, budgetInr, remainingBudgetInr, byCategory } = summary;
  const over = remainingBudgetInr != null && remainingBudgetInr < 0;
  return (
    <section className="panel p-5">
      <h2 className="text-muted text-lg font-semibold">{t('Spent so far')}</h2>
      <p className="text-4xl font-extrabold tabular-nums">{formatInr(totalSpentInr)}</p>
      {budgetInr != null && (
        <>
          <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-sm bg-ink/10">
            <div className={`h-full ${over ? 'bg-danger' : 'bg-board'}`} style={{ width: `${Math.min(100, (totalSpentInr / Math.max(budgetInr, 1)) * 100)}%` }} />
          </div>
          <p className={`mt-1 ${over ? 'font-semibold text-danger' : ''}`}>
            {over ? t('{{amount}} over your budget of {{budget}}', { amount: formatInr(-remainingBudgetInr), budget: formatInr(budgetInr) }) : t('{{amount}} left of {{budget}}', { amount: formatInr(remainingBudgetInr), budget: formatInr(budgetInr) })}
          </p>
        </>
      )}
      <ul className="mt-4 space-y-1">
        {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([key, amount]) => (
          <li key={key} className="flex justify-between"><span className="text-muted">{t(categoryLabel(key))}</span><span className="tabular-nums">{formatInr(amount)}</span></li>
        ))}
      </ul>
    </section>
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
  const items = list.data.items;
  const addButton = <Button onClick={() => setAdding(true)}>{t('Add an expense')}</Button>;
  return (
    <>
      {items.length ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2>{t('Expenses')}</h2>{addButton}</div>
            <ul className="space-y-3">
              {items.map((e) => (
                <li key={e.id} className="panel p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <h3>{e.title}</h3>
                      <p className="text-base text-muted">{t(categoryLabel(e.category))}, {formatDate(e.spentAt)}. {t('Paid by {{name}}', { name: e.paidByMember?.name || t('You') })}</p>
                    </div>
                    <p className="text-xl font-bold tabular-nums">{formatInr(e.amountInr)}</p>
                    <button type="button" className="btn-icon -mr-2 -mt-1.5" aria-label={t('Delete {{name}}', { name: e.title })} onClick={() => act(() => api.delete(`/expenses/${e.id}`), 'Expense deleted')}><Trash2 aria-hidden className="h-5 w-5" /></button>
                  </div>
                  {(e.splits.length > 1 || !e.splits[0]?.isSettled) && (
                    <ul className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                      {e.splits.map((s) => {
                        const isPayer = (s.tripMemberId || null) === (e.paidByMemberId || null);
                        const label = `${s.tripMember?.name || t('You')}: ${formatInr(s.shareAmountInr)}`;
                        return (
                          <li key={s.id}>
                            {isPayer ? <span className="inline-flex min-h-[44px] items-center px-2 text-muted">{label}</span> : (
                              <label className={`chip px-3 ${s.isSettled ? 'border-board bg-board-light' : ''}`}>
                                <input type="checkbox" className="h-5 w-5 accent-board" checked={s.isSettled} onChange={(ev) => act(() => api.patch(`/expenses/splits/${s.id}`, { isSettled: ev.target.checked }))} />
                                {label} {s.isSettled ? t('(paid back)') : t('(to pay back)')}
                              </label>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <aside className="space-y-5"><Totals summary={summary.data} /><Balances people={summary.data.people} /></aside>
        </div>
      ) : (
        <Empty title={t('No expenses yet')} action={addButton}>{trip.members.length ? t('Add what you spend and see who owes whom.') : t('Add what you spend. To split costs, first add your friends under People.')}</Empty>
      )}
      {adding && <AddExpense trip={trip} onAdded={reload} onClose={() => setAdding(false)} />}
    </>
  );
}
