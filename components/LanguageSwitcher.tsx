'use client';

import {useLocale} from 'next-intl';
import {useRouter, usePathname} from 'next/navigation';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function changeLanguage(newLocale: string) {
    const segments = pathname.split('/');
    segments[1] = newLocale;
    router.push(segments.join('/'));
  }

  return (
    <div style={{display: 'flex', gap: '10px'}}>
      <button disabled={locale === 'pt'} onClick={() => changeLanguage('pt')}>
        PT
      </button>

      <button disabled={locale === 'en'} onClick={() => changeLanguage('en')}>
        EN
      </button>

      <button disabled={locale === 'es'} onClick={() => changeLanguage('es')}>
        ES
      </button>
    </div>
  );
}