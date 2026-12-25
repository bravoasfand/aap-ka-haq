import type { Right, Taxonomy } from './types';

export function normalize(s: string): string {
  return s.toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '') // accents, harakat, hamza/madda marks, tatweel
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[يىے]/g, c => (c === 'ے' ? 'ے' : 'ی')).replace(/ك/g, 'ک').replace(/[هۃة]/g, 'ہ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/\b(maa?r ?p(ee|i)tt?)\b/g, 'torture').replace(/مار پیٹ/g, 'تشدد');
}
// Folds spelling differences (wakeel = vakil) and simple English endings. Digits are untouched.
const fold = (w: string) => w.replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ph/g, 'f')
  .replace(/q/g, 'k').replace(/w/g, 'v').replace(/([a-z])\1+/g, '$1')
  .replace(/^([a-z]{4,}?)(ing|ed|s)$/, '$1');

const STOP = new Set(('a an the of to in on is am are i my me can do what if by for and or ' +
  'how get does when right rights haq حق kab kaise کب کیسے during when with from at my ka ki ke ko se ne me mein hai hain kya aur mujhe mera meri کا کی کے کو سے نے میں ہے ہیں کیا اور مجھے میرا میری')
  .split(' ').map(w => fold(normalize(w))));
const tokens = (s: string) => normalize(s).split(' ').filter(Boolean).map(fold).filter(w => !STOP.has(w));

function near(a: string, b: string): boolean { // one typo, long words only
  if (a.length < 5 || /\d/.test(a) || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function createSearch(rights: Right[], tax: Taxonomy) {
  const labels = { ...tax.institutions, ...tax.situations, ...tax.categories };
  const groups = [...Object.values(labels), ...tax.synonyms].map(g => g.map(tokens).filter(w => w.length === 1).flat());
  const index = rights.map(r => {
    const tags = [...r.institutions, ...r.situations, r.category].flatMap(id => [id, ...(labels[id] ?? [])]);
    return { r, fields: ([
      [5, `${r.title.en} ${r.title.ur}`], [4, r.keywords.join(' ')], [3, tags.join(' ')],
      [2, `${r.reference.law} ${r.reference.provision}`], [1, `${r.summary.en} ${r.summary.ur}`]
    ] as const).map(([weight, text]) => ({ weight, words: new Set(tokens(text)) })) };
  });
  return (query: string): Right[] => {
    const q = tokens(query);
    if (!q.length) return rights;
    const terms = q.map(t => {
      const g = groups.filter(x => x.includes(t));
      const found = g.length ? g : groups.filter(x => x.some(w => near(t, w)));
      return { t, known: g.length > 0, alts: new Set([t, ...found.flat()]) };
    });
    return index.map(d => {
      let score = 0;
      for (const { t, alts, known } of terms) {
        const hit = d.fields.find(f => [...f.words].some(w =>
          alts.has(w) || (t.length >= 4 && !/\d/.test(t) && w.startsWith(t)) || (!known && near(t, w))));
        if (!hit) return { r: d.r, score: 0 }; // every meaningful word must match
        score += hit.weight;
      }
      return { r: d.r, score };
    }).filter(x => x.score).sort((a, b) => b.score - a.score).map(x => x.r);
  };
}

// Departments named anywhere in the query, by any English, Urdu or Roman Urdu alias.
export function matchDepartments(query: string, tax: Taxonomy): string[] {
  const q = tokens(query);
  return Object.entries(tax.institutions).filter(([, names]) => names.some(n => {
    const a = tokens(n);
    return a.length > 0 && a.every(w => q.some(t => t === w || near(t, w)));
  })).map(([id]) => id);
}
// Specific rights first, then general rights that apply at government offices.
export const rightsFor = (rights: Right[], id: string): Right[] => [
  ...rights.filter(r => r.institutions.includes(id)),
  ...rights.filter(r => !r.institutions.includes(id) && r.kind === 'constitutional' && r.institutions.includes('government'))
];
