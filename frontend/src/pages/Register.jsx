import { useRef } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthPage from '../components/AuthPage';
import PasswordInput from '../components/PasswordInput';
import { Button, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAction, useTitle, useValues } from '../lib/hooks';

export default function Register() {
  const { t } = useTranslation();
  const { user, startSession } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const registering = useRef(false);
  const { values, bind } = useValues({ fullName: '', email: '', mobile: '', password: '' });
  const register = useAction(async () => {
    const session = await api.post('/auth/register', values);
    registering.current = true;
    startSession(session);
    navigate(session.codeSent ? '/verify' : state?.from || '/trips', { replace: true, state });
  });
  useTitle(t('Create an account'));

  if (user && !registering.current) return <Navigate to={state?.from || '/trips'} replace />;
  return (
    <AuthPage
      title={t('Create an account')}
      intro={t('It is free. Your trips, bookings and expenses stay in one place.')}
      footer={<>{t('Already have an account?')} <Link to="/login" state={state} className="link">{t('Log in')}</Link></>}
    >
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); register.run(); }}>
        <Field label={t('Full name')} error={register.fields.fullName}>
          <input autoComplete="name" {...bind('fullName')} />
        </Field>
        <Field label={t('Email')} error={register.fields.email}>
          <input type="email" autoComplete="email" {...bind('email')} />
        </Field>
        <Field label={t('Mobile number')} optional error={register.fields.mobile}>
          <input type="tel" autoComplete="tel" {...bind('mobile')} />
        </Field>
        <Field label={t('Password')} hint={t('At least 8 characters, with a capital letter and a number')} error={register.fields.password}>
          <PasswordInput autoComplete="new-password" {...bind('password')} />
        </Field>
        <FormError error={register.error} shown={Object.keys(values)} />
        <Button type="submit" busy={register.busy} className="w-full">{t('Create account')}</Button>
      </form>
    </AuthPage>
  );
}
