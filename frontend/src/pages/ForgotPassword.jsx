import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AuthPage from '../components/AuthPage';
import PasswordInput from '../components/PasswordInput';
import { useToast } from '../components/Toast';
import { Button, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAction, useTitle, useValues } from '../lib/hooks';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { startSession } = useAuth();
  const [sent, setSent] = useState(false);
  const { values, bind } = useValues({ email: '', code: '', password: '' });
  useTitle(t('Reset your password'));

  const send = useAction(async () => {
    await api.post('/auth/forgot-password', { email: values.email });
    setSent(true);
  });
  const reset = useAction(async () => {
    startSession(await api.post('/auth/reset-password', values));
    toast('Password changed');
    navigate('/trips', { replace: true });
  });
  const current = sent ? reset : send;

  return (
    <AuthPage
      icon={KeyRound}
      title={t('Reset your password')}
      intro={sent ? t('If an account uses {{email}}, a 6-digit code is on its way.', { email: values.email }) : t('We will email you a code to set a new password.')}
    >
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); current.run(); }}>
        {sent ? (
          <>
            <Field label={t('Code')} error={reset.fields.code}>
              <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...bind('code')} />
            </Field>
            <Field label={t('New password')} hint={t('At least 8 characters, with a capital letter and a number')} error={reset.fields.password}>
              <PasswordInput autoComplete="new-password" {...bind('password')} />
            </Field>
          </>
        ) : (
          <Field label={t('Email')} error={send.fields.email}>
            <input type="email" autoComplete="email" {...bind('email')} />
          </Field>
        )}
        <FormError error={current.error} shown={['email', 'code', 'password']} />
        <Button type="submit" busy={current.busy} className="w-full">{sent ? t('Change password') : t('Send code')}</Button>
        {sent && <Button variant="ghost" className="w-full" onClick={() => setSent(false)}>{t('Use another email')}</Button>}
        <p className="text-center text-sm"><Link to="/login" className="link">{t('Back to log in')}</Link></p>
      </form>
    </AuthPage>
  );
}
