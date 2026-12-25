import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Crown, Mail, Phone, ShieldAlert, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../components/Toast';
import { Button, Choices, ConfirmDialog, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { buyPremium } from '../lib/checkout';
import { formatInr, initials } from '../lib/format';
import { useAction, useFeatures, useTitle, useValues } from '../lib/hooks';
import { BUDGET_STYLES, FOOD, INTERESTS, PACES } from '../lib/options';

function PlanCard() {
  const { t } = useTranslation();
  const toast = useToast();
  const { user, setUser } = useAuth();
  const features = useFeatures();
  const premium = user.plan.tier === 'PREMIUM';
  const buy = useAction(async () => {
    const updated = await buyPremium(user);
    if (!updated) return;
    setUser(updated);
    toast('Premium is active');
  });
  const perks = premium
    ? [t('Unlimited AI plans'), t('Trips of up to {{n}} days', { n: user.plan.maxTripDays })]
    : [t('{{n}} AI plans a day', { n: user.plan.aiPerDay }), t('Trips of up to {{n}} days', { n: user.plan.maxTripDays })];
  return (
    <section className={`mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 ${premium ? 'bg-gradient-to-br from-brand-700 via-brand-600 to-sunset-500 text-white shadow-glow' : 'card'}`}>
      <div>
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Crown aria-hidden className="h-5 w-5" /> {premium ? t('Premium') : t('Free plan')}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">{perks.map((p) => <li key={p} className="flex items-center gap-1.5"><Check aria-hidden className="h-4 w-4 shrink-0" />{p}</li>)}</ul>
      </div>
      {!premium && features?.premiumPriceInr && (
        <div className="max-w-md space-y-3">
          <p className="text-sm text-slate-500">{t('Premium gives you unlimited AI plans and trips of up to {{n}} days, for one payment.', { n: 21 })}</p>
          <FormError error={buy.error} />
          <Button variant="sunset" busy={buy.busy} onClick={() => buy.run()}>{t('Get Premium for {{amount}}', { amount: formatInr(features.premiumPriceInr) })}</Button>
        </div>
      )}
    </section>
  );
}

function Details() {
  const { t } = useTranslation();
  const toast = useToast();
  const { user, setUser } = useAuth();
  const features = useFeatures();
  const { values, bind } = useValues({ fullName: user.fullName, mobile: user.mobile || '' });
  const save = useAction(async () => {
    const data = await api.put('/users/profile', values);
    setUser(data.user);
    toast('Details saved');
  });
  const verified = <span className="inline-flex items-center gap-1 text-emerald-700"><Check aria-hidden className="h-3.5 w-3.5" />{t('Verified')}</span>;
  return (
    <form noValidate className="card h-fit space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
      <h2 className="font-semibold">{t('Account Details')}</h2>
      <Field icon={User} label={t('Full Name')} error={save.fields.fullName}><input autoComplete="name" {...bind('fullName')} /></Field>
      <div>
        <Field icon={Mail} label={t('Email')}><input value={user.email} readOnly className="!bg-slate-50 !text-slate-500" /></Field>
        <p className="mt-1.5 text-xs">{user.isEmailVerified ? verified : features?.emailCodes && <Link to="/verify" className="link">{t('Verify email')}</Link>}</p>
      </div>
      <div>
        <Field icon={Phone} label={t('Mobile')} optional error={save.fields.mobile}><input type="tel" autoComplete="tel" {...bind('mobile')} /></Field>
        {user.mobile && user.mobile === values.mobile && <p className="mt-1.5 text-xs">{user.isMobileVerified ? verified : features?.smsCodes && <Link to="/verify?channel=mobile" className="link">{t('Verify mobile')}</Link>}</p>}
      </div>
      <FormError error={save.error} shown={['fullName', 'mobile']} />
      <Button type="submit" busy={save.busy} className="w-full">{t('Save Changes')}</Button>
      <Link to="/emergency" className="flex items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100"><ShieldAlert aria-hidden className="h-4 w-4" /> {t('Manage Emergency Contacts')}</Link>
    </form>
  );
}

function Preferences() {
  const { t } = useTranslation();
  const toast = useToast();
  const { user, setUser } = useAuth();
  const saved = user.preferences || {};
  const { values, set } = useValues({ interests: saved.interests || [], foodPreferences: saved.foodPreferences || [], budgetStyle: saved.budgetStyle || 'MODERATE', travelStyle: saved.travelStyle || '' });
  const save = useAction(async () => {
    const { preferences } = await api.put('/users/preferences', { ...values, travelStyle: values.travelStyle || null });
    setUser((old) => ({ ...old, preferences }));
    toast('Preferences saved');
  });
  return (
    <form className="card h-fit space-y-5 p-6" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
      <div><h2 className="font-semibold">{t('Travel Preferences')}</h2><p className="mt-1 text-xs text-slate-500">{t('New plans take this into account.')}</p></div>
      <Choices multiple legend={t('Interests')} options={INTERESTS} value={values.interests} onChange={(interests) => set({ interests })} />
      <Choices multiple legend={t('Food')} options={FOOD.map((x) => [x, x])} value={values.foodPreferences} onChange={(foodPreferences) => set({ foodPreferences })} />
      <Choices legend={t('Budget Style')} options={BUDGET_STYLES} value={values.budgetStyle} onChange={(budgetStyle) => set({ budgetStyle })} />
      <Choices legend={t('Travel Style')} options={PACES} value={values.travelStyle} onChange={(travelStyle) => set({ travelStyle })} />
      <FormError error={save.error} />
      <Button type="submit" busy={save.busy} className="w-full">{t('Save Preferences')}</Button>
    </form>
  );
}

export default function Profile() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { user, logOut } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const remove = useAction(async () => {
    await api.delete('/users/me');
    navigate('/');
    logOut();
    toast('Account deleted');
  });
  useTitle(t('Profile'));
  return (
    <div className="container-page py-12">
      <div className="mb-8 flex items-center gap-4">
        <div aria-hidden className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-700">{initials(user.fullName)}</div>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold">{user.fullName}</h1>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
        </div>
      </div>
      <PlanCard />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2"><Details /><Preferences /></div>
      <section className="mt-10 border-t border-slate-200 pt-6">
        <h2 className="font-semibold">{t('Delete your account')}</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">{t('This removes your trips, bookings, expenses and contacts for good.')}</p>
        <Button variant="secondary" className="!border-rose-200 !text-rose-600 hover:!bg-rose-50" onClick={() => setDeleting(true)}>{t('Delete account')}</Button>
      </section>
      {deleting && (
        <ConfirmDialog title={t('Delete your account?')} confirmLabel={t('Delete account')} busy={remove.busy} error={remove.error} onConfirm={() => remove.run()} onClose={() => setDeleting(false)}>
          {t('This removes your trips, bookings, expenses and contacts for good.')}
        </ConfirmDialog>
      )}
    </div>
  );
}
