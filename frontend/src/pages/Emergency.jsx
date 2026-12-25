import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, X } from 'lucide-react';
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
      <h3 className="mb-2">{title}</h3>
      {items.length === 0 && <p className="text-muted">{t('None found within 10 km.')}</p>}
      <ul className="panel divide-y divide-line empty:hidden">
        {items.map((s) => (
          <li key={s.id} className="p-4">
            <p className="font-semibold">{s.name}</p>
            <p className="text-base text-muted">{t('{{n}} km away', { n: s.distanceKm })}</p>
            <div className="flex flex-wrap gap-x-5">
              <a className="link flex min-h-[44px] items-center" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`}>{t('Directions')}</a>
              {s.phone && <a className="link flex min-h-[44px] items-center" href={`tel:${s.phone.split(/[;,]/)[0].replace(/[^+\d]/g, '')}`}>{t('Call')}</a>}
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
    <section>
      <h2>{t('Help near you')}</h2>
      <p className="mb-4 mt-1 text-muted">{t('Your location is used for this search only and is not saved.')}</p>
      <Button busy={find.busy} onClick={() => find.run()}>{!find.busy && <MapPin aria-hidden className="h-5 w-5" />}{t('Find hospitals and police')}</Button>
      <div className="mt-4 empty:hidden"><FormError error={find.error} /></div>
      {services && (
        <div className="mt-5 grid gap-6 md:grid-cols-2">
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
  const { data, error, loading, reload } = useFetch('/emergency/contacts');
  const { values, set, bind } = useValues({ name: '', relation: '', phone: '' });
  const add = useAction(async () => {
    await api.post('/emergency/contacts', values);
    set({ name: '', relation: '', phone: '' });
    reload();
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
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        {loading && <Loading rows={1} />}
        {error && <LoadError error={error} onRetry={reload} />}
        {data?.items.length === 0 && <p className="text-muted">{t('Add someone you would call first.')}</p>}
        {data?.items.length > 0 && (
          <ul className="panel divide-y divide-line">
            {data.items.map((c) => (
              <li key={c.id} className="flex items-center gap-2 py-3 pl-4 pr-2">
                <div className="min-w-0 flex-1"><p className="font-semibold">{c.name}</p><p className="text-base text-muted">{[c.relation, c.phone].filter(Boolean).join(', ')}</p></div>
                <a href={`tel:${c.phone}`} className="btn btn-plain px-4" aria-label={t('Call {{name}}', { name: c.name })}><Phone aria-hidden className="h-5 w-5" /> {t('Call')}</a>
                <button type="button" className="btn-icon" aria-label={t('Remove {{name}}', { name: c.name })} onClick={() => remove(c)}><X aria-hidden className="h-5 w-5" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form noValidate className="panel h-fit space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); add.run(); }}>
        <Field label={t('Name')} error={add.fields.name}><input {...bind('name')} maxLength={80} /></Field>
        <Field label={t('Relation')} optional error={add.fields.relation}><input {...bind('relation')} maxLength={40} /></Field>
        <Field label={t('Phone')} error={add.fields.phone}><input type="tel" {...bind('phone')} /></Field>
        <FormError error={add.error} shown={['name', 'relation', 'phone']} />
        <Button type="submit" busy={add.busy}>{t('Save contact')}</Button>
      </form>
    </div>
  );
}

export default function Emergency() {
  const { t } = useTranslation();
  const { user } = useAuth();
  useTitle(t('Emergency help'));
  const [[main, mainLabel], ...others] = HELPLINES;
  return (
    <div className="page space-y-12">
      <section>
        <h1>{t('Emergency help')}</h1>
        <a href={`tel:${main}`} className="mt-6 flex items-center gap-5 rounded-lg bg-danger p-5 text-white hover:bg-[#8c1d17] sm:p-6">
          <Phone aria-hidden className="h-9 w-9 shrink-0" />
          <span><span className="block text-4xl font-extrabold leading-none">{t('Call {{name}}', { name: main })}</span><span className="mt-1 block text-lg">{t(mainLabel)}</span></span>
        </a>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {others.map(([number, label]) => (
            <li key={number}>
              <a href={`tel:${number}`} className="panel flex min-h-[64px] items-center gap-4 px-4 hover:border-ink"><strong className="w-14 text-2xl tabular-nums">{number}</strong><span>{t(label)}</span></a>
            </li>
          ))}
        </ul>
      </section>
      {user && <Nearby />}
      <section>
        <h2 className="mb-4">{t('Your emergency contacts')}</h2>
        {user ? <Contacts /> : <p><Link to="/login" state={{ from: '/emergency' }} className="link">{t('Log in')}</Link> {t('to save contacts and find hospitals near you.')}</p>}
      </section>
    </div>
  );
}
