import { HINDI_TEXT } from './hindiText';

// Text lookup for interface text that has no key in translations.js.
const TEXT = { HI: HINDI_TEXT };

// Translated text -> English. The approved medical documents are in English, so the
// chat can send the English meaning of a suggested question along with the Hindi one.
const toEnglishMap = new Map();
for (const dict of Object.values(TEXT)) {
  for (const [en, local] of Object.entries(dict)) {
    if (local !== en && !toEnglishMap.has(local)) toEnglishMap.set(local, en);
  }
}

export function rememberEnglish(local, english) {
  if (typeof local === 'string' && typeof english === 'string' && english && local !== english) {
    toEnglishMap.set(local, english);
  }
}

export function toEnglish(text) {
  return toEnglishMap.get(text) ?? text;
}

// Exact-match translation; anything not in the dictionary is returned unchanged.
export function translateText(lang, text) {
  if (typeof text !== 'string') return text;
  const dict = TEXT[lang];
  return dict && Object.hasOwn(dict, text) ? dict[text] : text;
}

const fill = (template, vars) =>
  template.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));

// Translation with values, e.g. ('Ask AI for {label}', { label }).
export function translateTemplate(lang, template, vars = {}) {
  const local = fill(translateText(lang, template), vars);
  if (lang !== 'EN') {
    const englishVars = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, toEnglish(v)]));
    rememberEnglish(local, fill(template, englishVars));
  }
  return local;
}

// Translates every string inside plain objects and arrays.
export function translateData(lang, value) {
  if (!TEXT[lang]) return value;
  if (typeof value === 'string') return translateText(lang, value);
  if (Array.isArray(value)) return value.map((item) => translateData(lang, item));
  if (value && Object.getPrototypeOf(value) === Object.prototype && !value.$$typeof) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translateData(lang, v)]));
  }
  return value;
}
