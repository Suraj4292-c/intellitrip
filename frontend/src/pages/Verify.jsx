import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, ShieldCheck, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AuthPage from '../components/AuthPage';
import { useToast } from '../components/Toast';
import { Button, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAction, useFeatures, useTitle } from '../lib/hooks';

export default function Verify() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const { user, setUser } = useAuth();
  const features = useFeatures();
  const [code, setCode] = useState('');
  const mobile = params.get('channel') === 'mobile';
  const channel = mobile ? 'MOBILE' : 'EMAIL';
  const next = state?.from || '/profile';
  useTitle(mobile ? t('Verify mobile') : t('Verify email'));

  const verify = useAction(async () => {
    const data = await api.post('/auth/verify-code', { channel, code });
    setUser((old) => ({ ...old, ...data.user }));
    toast(mobile ? 'Mobile number verified' : 'Email verified');
    navigate(next, { replace: true });
  });
  const send = useAction(async () => {
    await api.post('/auth/send-code', { channel });
    toast('Code sent');
  });

  const done = mobile ? user.isMobileVerified || !user.mobile : user.isEmailVerified;
  if (done && !verify.busy) return <Navigate to={next} replace />;

  const available = !features || (mobile ? features.smsCodes : features.emailCodes);
  if (!available) {
    return (
      <AuthPage title={t('Codes cannot be sent yet')} intro={t('This site is not set up to send codes. You can use everything else in the meantime.')}>
        <Link to="/trips" className="btn-primary flex">{t('Go to your trips')}</Link>
      </AuthPage>
    );
  }
  return (
    <AuthPage
      icon={mobile ? Smartphone : Mail}
      title={mobile ? t('Verify your mobile number') : t('Verify your email')}
      intro={t('Enter the 6-digit code sent to {{address}}. It can take a minute, and may be in spam.', { address: mobile ? user.mobile : user.email })}
    >
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); verify.run(); }}>
        <Field label={t('Code')} error={verify.fields.code}>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="••••••"
            className="text-center !text-2xl tracking-[0.5em]"
          />
        </Field>
        <FormError error={verify.error || send.error} shown={['code']} />
        <Button type="submit" busy={verify.busy} className="w-full">{!verify.busy && <ShieldCheck aria-hidden className="h-4 w-4" />} {t('Verify')}</Button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <button type="button" className="link py-2 disabled:opacity-50" disabled={send.busy} onClick={() => send.run()}>{t('Resend code')}</button>
          <Link to={next} className="py-2 text-slate-500 hover:underline">{t('Do this later')}</Link>
        </div>
      </form>
    </AuthPage>
  );
}
