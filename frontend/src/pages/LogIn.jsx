import { Link, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthPage from '../components/AuthPage';
import PasswordInput from '../components/PasswordInput';
import { Button, Field, FormError } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAction, useTitle, useValues } from '../lib/hooks';

export default function LogIn() {
  const { t } = useTranslation();
  const { user, startSession } = useAuth();
  const { state } = useLocation();
  const { values, bind } = useValues({ identifier: '', password: '' });
  const logIn = useAction(async () => startSession(await api.post('/auth/login', values)));
  useTitle(t('Log in'));

  if (user) return <Navigate to={state?.from || '/trips'} replace />;
  return (
    <AuthPage
      title={t('Log in')}
      footer={<>{t('New here?')} <Link to="/register" state={state} className="link">{t('Create an account')}</Link></>}
    >
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); logIn.run(); }}>
        <Field label={t('Email or mobile number')} error={logIn.fields.identifier}>
          <input autoComplete="username" autoCapitalize="none" {...bind('identifier')} />
        </Field>
        <Field label={t('Password')} error={logIn.fields.password}>
          <PasswordInput autoComplete="current-password" {...bind('password')} />
        </Field>
        <FormError error={logIn.error} shown={['identifier', 'password']} />
        <Button type="submit" busy={logIn.busy} className="w-full">{t('Log in')}</Button>
        <p><Link to="/forgot-password" className="link">{t('Forgot your password?')}</Link></p>
      </form>
    </AuthPage>
  );
}
