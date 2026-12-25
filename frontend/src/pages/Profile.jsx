import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../components/Toast';
import { Button, Choices, ConfirmDialog, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { buyPremium } from '../lib/checkout';
import { formatInr } from '../lib/format';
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
    <section className={`overflow-hidden rounded-lg border-2 border-ink ${premium ? 'bg-highway' : 'bg-white'}`}>
      <div className="p-5">
        <h2 className="text-3xl font-extrabold">{premium ? t('Premium') : t('Free')}</h2>
        <ul className="mt-3 space-y-1">{perks.map((p) => <li key={p} className="flex items-center gap-2"><Check aria-hidden className="h-5 w-5 shrink-0" />{p}</li>)}</ul>
        {!premium && features?.premiumPriceInr && (
          <div className="mt-4 space-y-3">
            <p>{t('Premium gives you unlimited AI plans and trips of up to {{n}} days, for one payment.', { n: 21 })}</p>
            <FormError error={buy.error} />
            <Button busy={buy.busy} onClick={() => buy.run()}>{t('Get Premium for {{amount}}', { amount: formatInr(features.premiumPriceInr) })}</Button>
          </div>
        )}
      </div>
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
  const verified = <span className="inline-flex items-center gap-1 font-semibold text-board"><Check aria-hidden className="h-5 w-5" />{t('Verified')}</span>;
  return (
    <form noValidate className="panel space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
      <h2>{t('Your details')}</h2>
      <div>
        <p className="font-semibold">{t('Email')}</p>
        <p className="flex flex-wrap items-center gap-x-4"><span className="break-all">{user.email}</span>{user.isEmailVerified ? verified : features?.emailCodes && <Link to="/verify" className="link inline-flex min-h-[44px] items-center">{t('Verify email')}</Link>}</p>
      </div>
      <Field label={t('Full name')} error={save.fields.fullName}><input autoComplete="name" {...bind('fullName')} /></Field>
      <div>
        <Field label={t('Mobile number')} optional error={save.fields.mobile}><input type="tel" autoComplete="tel" {...bind('mobile')} /></Field>
        {user.mobile && user.mobile === values.mobile && (user.isMobileVerified ? verified : features?.smsCodes && <Link to="/verify?channel=mobile" className="link inline-flex min-h-[44px] items-center">{t('Verify mobile')}</Link>)}
      </div>
      <FormError error={save.error} shown={['fullName', 'mobile']} />
      <Button type="submit" busy={save.busy}>{t('Save details')}</Button>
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
    <form className="panel space-y-6 p-5" onSubmit={(e) => { e.preventDefault(); save.run(); }}>
      <div><h2>{t('How you like to travel')}</h2><p className="mt-1 text-muted">{t('New plans take this into account.')}</p></div>
      <Choices multiple legend={t('What do you enjoy?')} options={INTERESTS} value={values.interests} onChange={(interests) => set({ interests })} />
      <Choices multiple legend={t('Food')} options={FOOD.map((x) => [x, x])} value={values.foodPreferences} onChange={(foodPreferences) => set({ foodPreferences })} />
      <Choices legend={t('Budget')} options={BUDGET_STYLES} value={values.budgetStyle} onChange={(budgetStyle) => set({ budgetStyle })} />
      <Choices legend={t('Pace')} options={PACES} value={values.travelStyle} onChange={(travelStyle) => set({ travelStyle })} />
      <FormError error={save.error} />
      <Button type="submit" busy={save.busy}>{t('Save preferences')}</Button>
    </form>
  );
}

export default function Profile() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { logOut } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const remove = useAction(async () => {
    await api.delete('/users/me');
    navigate('/');
    logOut();
    toast('Account deleted');
  });
  useTitle(t('Profile'));
  return (
    <div className="page">
      <h1 className="mb-6">{t('Profile')}</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <div className="space-y-6"><PlanCard /><Details /></div>
        <Preferences />
      </div>
      <section className="mt-10 border-t border-line pt-6">
        <h2>{t('Delete your account')}</h2>
        <p className="mb-4 mt-1 text-muted">{t('This removes your trips, bookings, expenses and contacts for good.')}</p>
        <Button variant="plain" className="text-danger" onClick={() => setDeleting(true)}>{t('Delete account')}</Button>
      </section>
      {deleting && (
        <ConfirmDialog title={t('Delete your account?')} confirmLabel={t('Delete account')} busy={remove.busy} error={remove.error} onConfirm={() => remove.run()} onClose={() => setDeleting(false)}>
          {t('This removes your trips, bookings, expenses and contacts for good.')}
        </ConfirmDialog>
      )}
    </div>
  );
}
