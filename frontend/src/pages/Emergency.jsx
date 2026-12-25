import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Hospital, MapPin, Phone, Plus, ShieldAlert, Siren, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../components/Toast';
import { Button, Field, FormError, LoadError, Loading } from '../components/ui';
import { ApiError, api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAction, useFetch, useTitle, useValues } from '../lib/hooks';
import { HELPLINES } from '../lib/options';

const locate = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new ApiError(0, 'This browser cannot share your location.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(coords),
      (err) => reject(new ApiError(0, err.code === 1 ? 'Allow location access in your browser, then try again.' : 'Your location could not be found. Try again outdoors.')),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  });

function ServiceList({ title, items }) {
  const { t } = useTranslation();
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      {items.length === 0 && <p className="text-xs text-slate-500">{t('None found within 10 km.')}</p>}
      <ul className="space-y-2">
        {items.map((s) => (
          <li key={s.id} className="rounded-lg bg-slate-50 p-3 text-xs">
            <p className="font-medium text-slate-700">{s.name}</p>
            <p className="text-slate-500">{t('{{n}} km away', { n: s.distanceKm })}</p>
            <div className="mt-1 flex flex-wrap gap-x-5">
              <a className="link py-1.5" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`}>{t('Directions')}</a>
              {s.phone && <a className="link py-1.5" href={`tel:${s.phone.split(/[;,]/)[0].replace(/[^+\d]/g, '')}`}>{t('Call')}</a>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Nearby() {
  const { t } = useTranslation();
  const [services, setServices] = useState(null);
  const find = useAction(async () => {
    const { latitude, longitude } = await locate();
    setServices(await api.get('/emergency/nearby', { lat: latitude.toFixed(4), lng: longitude.toFixed(4) }));
  });
  return (
    <section className="card p-5">
      <h2 className="mb-2 flex items-center gap-2 font-semibold"><Hospital aria-hidden className="h-4 w-4 text-brand-600" /> {t('Nearby Services')}</h2>
      <p className="mb-3 text-xs text-slate-500">{t('Find hospitals and police stations near you. Your location is used for this search only and is not saved.')}</p>
      <Button className="w-full" busy={find.busy} onClick={() => find.run()}>{!find.busy && <MapPin aria-hidden className="h-4 w-4" />} {t('Find Nearby Services')}</Button>
      <div className="mt-3 empty:hidden"><FormError error={find.error} /></div>
      {services && (
        <div className="mt-4 space-y-4">
          <ServiceList title={t('Hospitals')} items={services.hospitals} />
          <ServiceList title={t('Police stations')} items={services.police} />
        </div>
      )}
    </section>
  );
}

function Contacts() {
  const { t } = useTranslation();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const { data, error, loading, reload } = useFetch('/emergency/contacts');
  const { values, set, bind } = useValues({ name: '', relation: '', phone: '' });
  const add = useAction(async () => {
    await api.post('/emergency/contacts', values);
    set({ name: '', relation: '', phone: '' });
    reload();
    setAdding(false);
    toast('Contact saved');
  });
  const remove = async (contact) => {
    try {
      await api.delete(`/emergency/contacts/${contact.id}`);
      reload();
    } catch (err) {
      toast(err.message, { error: true });
    }
  };
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-semibold">{t('Your Emergency Contacts')}</h2>
        <Button variant="secondary" className="!px-3 !py-1.5 text-xs" aria-expanded={adding} onClick={() => setAdding(!adding)}><Plus aria-hidden className="h-3.5 w-3.5" /> {t('Add Contact')}</Button>
      </div>
      {adding && (
        <form noValidate className="card mb-4 space-y-3 p-4" onSubmit={(e) => { e.preventDefault(); add.run(); }}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label={t('Name')} error={add.fields.name}><input {...bind('name')} maxLength={80} /></Field>
            <Field label={t('Relation')} optional error={add.fields.relation}><input {...bind('relation')} maxLength={40} /></Field>
            <Field label={t('Phone')} error={add.fields.phone}><input type="tel" {...bind('phone')} /></Field>
          </div>
          <FormError error={add.error} shown={['name', 'relation', 'phone']} />
          <Button type="submit" busy={add.busy}>{t('Save')}</Button>
        </form>
      )}
      {loading && <Loading rows={1} />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data?.items.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">{t('No emergency contacts added yet.')}</p>}
      {data?.items.length > 0 && (
        <ul className="card divide-y divide-slate-100">
          {data.items.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0"><p className="font-medium">{c.name}</p><p className="text-xs text-slate-500">{c.relation}</p></div>
              <div className="flex shrink-0 items-center gap-1">
                <a href={`tel:${c.phone}`} aria-label={t('Call {{name}}', { name: c.name })} className="flex items-center gap-1 px-2 py-2 text-sm font-medium text-brand-600"><Phone aria-hidden className="h-3.5 w-3.5" /> {c.phone}</a>
                <button type="button" className="icon-btn hover:text-rose-500" aria-label={t('Remove {{name}}', { name: c.name })} onClick={() => remove(c)}><Trash2 aria-hidden className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Emergency() {
  const { t } = useTranslation();
  const { user } = useAuth();
  useTitle(t('Emergency & Safety'));
  return (
    <div className="container-page py-12">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600"><ShieldAlert aria-hidden className="h-5 w-5" /></span>
        <div>
          <h1 className="font-display text-3xl font-bold">{t('Emergency & Safety')}</h1>
          <p className="text-slate-500">{t('Keep contacts and services handy while you travel.')}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section>
            <h2 className="mb-3 font-semibold">{t('National Helplines (India)')}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {HELPLINES.map(([number, label]) => (
                <li key={number} className="first:col-span-2">
                  <a href={`tel:${number}`} className="card flex h-full flex-col items-center gap-1 p-4 text-center transition hover:border-rose-200">
                    <Siren aria-hidden className="h-5 w-5 text-rose-500" />
                    <strong className="text-sm font-semibold">{number}</strong>
                    <span className="text-xs text-slate-500">{t(label)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          {user && <Contacts />}
        </div>
        <div>
          {user ? <Nearby /> : <p className="card p-5 text-sm text-slate-600"><Link to="/login" state={{ from: '/emergency' }} className="link">{t('Log in')}</Link> {t('to save contacts and find hospitals near you.')}</p>}
        </div>
      </div>
    </div>
  );
}
