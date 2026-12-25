import { X } from 'lucide-react';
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
    <div className="grid gap-8 md:grid-cols-2">
      <section>
        <h2 className="mb-4">{t('Who is going?')}</h2>
        <ul className="panel divide-y divide-line">
          <li className="p-4 font-semibold">{t('You')}</li>
          {trip.members.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 py-2 pl-4 pr-2">
              <div className="min-w-0"><p className="font-semibold">{m.name}</p>{m.email && <p className="truncate text-base text-muted">{m.email}</p>}</div>
              <button type="button" className="btn-icon" aria-label={t('Remove {{name}}', { name: m.name })} onClick={() => remove(m)}><X aria-hidden className="h-5 w-5" /></button>
            </li>
          ))}
        </ul>
      </section>
      <form noValidate className="panel h-fit space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); add.run(); }}>
        <h2>{t('Add someone')}</h2>
        <p className="text-muted">{t('People you add can share expenses. They are not sent anything.')}</p>
        <Field label={t('Name')} error={add.fields.name}><input {...bind('name')} maxLength={80} /></Field>
        <Field label={t('Email')} optional error={add.fields.email}><input type="email" {...bind('email')} /></Field>
        <FormError error={add.error} shown={['name', 'email']} />
        <Button type="submit" busy={add.busy}>{t('Add')}</Button>
      </form>
    </div>
  );
}
