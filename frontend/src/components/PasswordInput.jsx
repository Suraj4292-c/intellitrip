import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function PasswordInput({ className = '', ...props }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input type={visible ? 'text' : 'password'} className={`${className} pr-11`} {...props} />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? t('Hide password') : t('Show password')} className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600">
        <Icon aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}
