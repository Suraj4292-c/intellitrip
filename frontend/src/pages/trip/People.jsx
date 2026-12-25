import { Mail, UserPlus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../components/Toast';
import { Button, Field, FormError } from '../../components/ui';
import { api } from '../../lib/api';
import { useAction, useValues } from '../../lib/hooks';

export default function People({ trip, reload }) {
  const { t } = useTranslation();
  const toast = useToast();
  const { values, set, bind } = useValues({ name: '', email: '' });
  const add = useAction(async () => {
    await api.post(`/trips/${trip.id}/members`, values);
    set({ name: '', email: '' });
    reload();
  });
  const remove = async (member) => {
    try {
      await api.delete(`/trips/${trip.id}/members/${member.id}`);
      reload();
    } catch (err) {
      toast(err.message, { error: true });
    }
  };
  return (
    <div className="space-y-6">
      <form noValidate className="card p-5" onSubmit={(e) => { e.preventDefault(); add.run(); }}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field className="flex-1" label={t('Name')} error={add.fields.name}><input {...bind('name')} maxLength={80} /></Field>
          <Field className="flex-1" label={t('Email')} optional error={add.fields.email}><input type="email" {...bind('email')} /></Field>
          <Button type="submit" busy={add.busy} className="sm:mt-[1.6rem]"><UserPlus aria-hidden className="h-4 w-4" /> {t('Add')}</Button>
        </div>
        <p className="mt-3 text-xs text-slate-500">{t('People you add can share expenses. They are not sent anything.')}</p>
        <div className="mt-3 empty:hidden"><FormError error={add.error} shown={['name', 'email']} /></div>
      </form>

      {trip.members.length === 0 ? (
        <p className="card p-6 text-center text-sm text-slate-500">{t('No travelers added yet. Expenses will be tracked against you only.')}</p>
      ) : (
        <ul className="card divide-y divide-slate-100">
          {trip.members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 p-4">
              <div aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold uppercase text-brand-700">{m.name[0]}</div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{m.name}</p>
                {m.email && <p className="flex items-center gap-1 truncate text-xs text-slate-500"><Mail aria-hidden className="h-3 w-3" /> {m.email}</p>}
              </div>
              <button type="button" className="icon-btn hover:text-rose-500" aria-label={t('Remove {{name}}', { name: m.name })} onClick={() => remove(m)}><X aria-hidden className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
