import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import '../styles/Language.css';

export default function LanguageDocument() {
  const language = useLanguage();
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    // The existing administration workspace retains its own language and layout.
    const current = pathname.startsWith('/admin-dashboard') ? 'en' : language;
    document.documentElement.lang = current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    document.title = current === 'ar' ? 'محمود أحمد | مطوّر ويب' : 'Mahmoud Ahmed | Web Developer';
  }, [language, pathname]);
  return null;
}
