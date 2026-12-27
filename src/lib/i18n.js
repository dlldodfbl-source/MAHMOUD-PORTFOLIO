import { useSyncExternalStore } from 'react';
import { ar, en } from './translations';
import { assistantEnglish } from './assistantTranslations';

const STORAGE_KEY = 'mahmoud-portfolio-language';
let language = 'en';
try { if (localStorage.getItem(STORAGE_KEY) === 'ar') language = 'ar'; } catch { /* Storage may be unavailable. */ }
const listeners = new Set();
const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
export const getLanguage = () => language;
export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage, () => 'en');
export function setLanguage(next) {
  if (!['en', 'ar'].includes(next) || next === language) return;
  language = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Keep switching available without storage. */ }
  listeners.forEach(listener => listener());
}
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) setLanguage(event.newValue === 'ar' ? 'ar' : 'en');
});

// Translate countries for display and search without changing their canonical names.
const countryArabic = new Map();
const englishRegions = new Intl.DisplayNames(['en'], { type: 'region' });
const arabicRegions = new Intl.DisplayNames(['ar'], { type: 'region' });
for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
  const code = String.fromCharCode(a, b);
  const name = englishRegions.of(code);
  if (name !== code) countryArabic.set(name, arabicRegions.of(code));
}
export function countryName(country, selectedLanguage = language) {
  return selectedLanguage === 'ar' ? arabicRegions.of(country.code) : country.name;
}

// Called only at display boundaries. User-entered free text is never translated.
export function t(value) {
  if (typeof value !== 'string') return value;
  const key = value.replace(/\s+/g, ' ').trim();
  if (language === 'en') {
    return en[key] ?? assistantEnglish[key] ?? value;
  }
  if (ar[key]) return ar[key];
  if (countryArabic.has(key)) return countryArabic.get(key);
  let match;
  if ((match = key.match(/^Nice to meet you, (.+)\.$/))) return `أهلًا بيك يا ${match[1]}.`;
  if ((match = key.match(/^(.+)\. Good direction\.$/))) return `${t(match[1])}. تمام، نكمل التفاصيل.`;
  if ((match = key.match(/^Enter your phone number for (.+)\. You can enter it with or without the (.+) country code\.$/))) return `اكتب رقم تليفونك في ${t(match[1])}. ممكن تكتبه بكود الدولة ${match[2]} أو من غيره.`;
  if ((match = key.match(/^Country changed to (.+)\. Please enter a new valid phone number for (.+)\.$/))) return `اتغيّرت الدولة إلى ${t(match[1])}. اكتب رقم صحيح جديد بكود ${match[2]}.`;
  if ((match = key.match(/^(That number has an invalid length for|Enter a valid phone number for) (.+) \(([^)]+)\)\.(?: Example: (.+)\.)?$/))) return `${match[1].startsWith('That') ? 'طول الرقم غير صحيح لدولة' : 'اكتب رقم تليفون صحيح لدولة'} ${t(match[2])} (${match[3]}).${match[4] ? ` مثال: ${match[4]}.` : ''}`;
  if ((match = key.match(/^e\.g\. (.+)$/))) return `مثال: ${match[1]}`;
  if ((match = key.match(/^(\S+) (.+) · (\+\d+)$/)) && countryArabic.has(match[2])) return `${match[1]} ${t(match[2])} · ${match[3]}`;
  if ((match = key.match(/^Go to (\d{4}) (.+)$/))) return `انتقل إلى ${match[1]} ${t(match[2])}`;
  if ((match = key.match(/^Visit (.+) website \(opens in a new tab\)$/))) return `زيارة موقع ${match[1]} (يفتح في تبويب جديد)`;
  if ((match = key.match(/^Select (.+)$/))) return `اختار ${match[1]}`;
  if ((match = key.match(/^(.+) website preview$/))) return `معاينة موقع ${match[1]}`;
  return value;
}

// Public presentation only: keep sentence punctuation, URLs and loading ellipses.
export function publicT(value) {
  const translated = t(value);
  return typeof translated === 'string' && !/^https?:\/\//.test(translated)
    ? translated.replace(/(?<!\.)[.۔]$/u, '')
    : translated;
}
