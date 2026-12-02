'use client';

import { Languages } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { tr } from '@/lib/locale';
import { setLanguage } from '@/lib/locale/actions';
import { useLocale } from '@/lib/locale/context';

function SwitchButton() {
  const locale = useLocale();
  const { pending } = useFormStatus();
  const next = locale === 'ar' ? 'en' : 'ar';
  return (
    <button className="language-switch" type="submit" name="locale" value={next}
      aria-label={tr(locale, 'Switch to Arabic', 'التبديل إلى الإنجليزية')} disabled={pending}>
      <Languages size={17} aria-hidden />
      <span lang={next} dir={next === 'ar' ? 'rtl' : 'ltr'}>{next === 'ar' ? 'العربية' : 'English'}</span>
    </button>
  );
}

export function LanguageSwitch() {
  return <form action={setLanguage} className="language-switch-form"><SwitchButton /></form>;
}
