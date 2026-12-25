import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function PasswordInput({ className = '', ...props }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input type={visible ? 'text' : 'password'} className={`${className} pr-12`} {...props} />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? t('Hide password') : t('Show password')} className="btn-icon absolute right-0.5 top-0.5">
        <Icon aria-hidden className="h-5 w-5" />
      </button>
    </div>
  );
}
