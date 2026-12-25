import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App as Native } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import data from '../content/rights.json';
import tax from '../content/taxonomy.json';
import type { Lang, Right, Taxonomy } from './types';
import { createSearch, matchDepartments, rightsFor } from './search';
import '@fontsource/noto-nastaliq-urdu/arabic-400.css';
import '@fontsource/noto-nastaliq-urdu/arabic-700.css';
import './styles.css';

const rights = data as Right[], labels = tax as Taxonomy;
const search = createSearch(rights, labels);
const load = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };
const UI = {
  en: { name: 'Aap Ka Haq', tag: 'Know Your Rights. Understand the Law.', find: 'Search: police, hospital, FBR, NADRA', home: 'Home', browse: 'Browse', saved: 'Saved', about: 'About', back: 'Back', institutions: 'By institution', situations: 'By situation', categories: 'By category', articles: 'Constitution articles', save: 'Save', unsave: 'Remove from saved', officer: 'Show Officer', say: 'You can say', do: 'What you can do', ex: 'Conditions and exceptions', none: 'No specific exception is listed in this summary.', law: 'Official wording', complaint: 'Complaint', noComplaint: 'No complaint channel has been verified yet.', review: 'Needs legal check', source: 'Checked with official source; not lawyer-reviewed', more: 'Rights at', gap: 'Department-specific documents, fees and procedures are listed only where verified. Much is not added yet.', done: 'Lawyer-reviewed', checked: 'Last legal verification', src: 'Official source (needs internet)', gazette: 'Gazette: 27th Amendment (needs internet)', empty: 'Nothing found. This topic may not be covered yet. Try police, court or school.', noSaved: 'Nothing saved yet. Open a right and press Save.', other: 'اردو', note: 'General information, not legal advice. Coverage is partial. Most provincial rules, AJK and GB are missing. Check the area shown on each right. In an emergency, contact a lawyer.' },
  ur: { name: 'آپ کا حق', tag: 'اپنے حقوق جانیں، قانون سمجھیں', find: 'تلاش کریں: پولیس، ہسپتال، نادرا', home: 'ہوم', browse: 'فہرست', saved: 'محفوظ', about: 'تعارف', back: 'واپس', institutions: 'ادارے کے لحاظ سے', situations: 'صورتِ حال کے لحاظ سے', categories: 'قسم کے لحاظ سے', articles: 'آئین کے آرٹیکل', save: 'محفوظ کریں', unsave: 'محفوظ سے ہٹائیں', officer: 'افسر کو دکھائیں', say: 'آپ کہہ سکتے ہیں', do: 'آپ کیا کریں', ex: 'شرائط اور مستثنیات', none: 'اس خلاصے میں کوئی مخصوص استثنا درج نہیں۔', law: 'اصل قانونی متن (انگریزی)', complaint: 'شکایت', noComplaint: 'ابھی کسی شکایت کے ذریعے کی تصدیق نہیں ہوئی۔', review: 'قانونی جانچ باقی ہے', source: 'سرکاری ماخذ سے ملایا گیا؛ وکیل کا جائزہ نہیں', more: 'حقوق:', gap: 'محکمے کے کاغذات، فیس اور طریقہ کار صرف تصدیق شدہ صورت میں درج ہیں۔ بہت کچھ ابھی شامل نہیں۔', done: 'وکیل سے تصدیق شدہ', checked: 'آخری قانونی تصدیق', src: 'سرکاری ماخذ (انٹرنیٹ درکار)', gazette: 'گزٹ: 27ویں ترمیم (انٹرنیٹ درکار)', empty: 'کچھ نہیں ملا۔ شاید یہ موضوع ابھی شامل نہیں۔ پولیس، عدالت یا اسکول لکھیں۔', noSaved: 'ابھی کچھ محفوظ نہیں۔ کوئی حق کھول کر محفوظ کریں۔', other: 'English', note: 'یہ عمومی معلومات ہیں، قانونی مشورہ نہیں۔ معلومات نامکمل ہیں۔ بیشتر صوبائی قوانین، آزاد کشمیر اور گلگت بلتستان شامل نہیں۔ ہر حق پر لکھا علاقہ دیکھیں۔ ہنگامی صورت میں وکیل سے رابطہ کریں۔' }
};
const byArticle = rights.filter(r => r.kind === 'constitutional').sort((a, b) => a.reference.provision.localeCompare(b.reference.provision, 'en', { numeric: true }));

function App() {
  const [lang, setLang] = useState<Lang>(load('lang') === 'ur' ? 'ur' : 'en');
  const [saved, setSaved] = useState<string[]>(() => { try { const v = JSON.parse(load('saved') ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } });
  const [q, setQ] = useState('');
  const [path, setPath] = useState(location.hash.slice(2));
  const t = UI[lang];
  useEffect(() => {
    const onHash = () => { setPath(location.hash.slice(2)); window.scrollTo(0, 0); };
    addEventListener('hashchange', onHash);
    const back = Capacitor.isNativePlatform() ? Native.addListener('backButton', () => {
      if (location.hash && location.hash !== '#/') history.back(); else void Native.exitApp();
    }) : null;
    return () => { removeEventListener('hashchange', onHash); void back?.then(h => h.remove()); };
  }, []);
  useEffect(() => { store('lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'; }, [lang]);

  const [page = '', a, b] = path.split('/');
  const right = rights.find(r => r.id === a);
  const list = (items: Right[], empty: string) => items.length ? items.map(r =>
    <a className="row" key={r.id} href={`#/r/${r.id}`}><strong>{r.title[lang]}</strong><small><bdi dir="ltr">{r.reference.provision} · {r.jurisdictions.join(', ')}</bdi></small></a>) : <p>{empty}</p>;
  const status = (r: Right) => <p className="status">{r.verification.status === 'lawyer-reviewed' ? t.done : r.verification.status === 'source-verified' ? t.source : t.review}</p>;
  const ref = (r: Right) => <bdi lang="en" dir="ltr">{r.reference.law}, {r.reference.provision}</bdi>;
  const label = (kind: 'institutions' | 'situations' | 'categories', id: string) => labels[kind][id][lang === 'en' ? 0 : 1];

  const results = () => {
    const depts = q.trim() ? matchDepartments(q, labels) : [];
    // A department match takes priority: show only that department's records plus
    // shared constitutional protections, not unrelated results caused by aliases.
    if (depts.length) return <>
      {depts.map(id => <section key={id}>
        <a className="row" href={`#/browse/institutions/${id}`}><strong>{label('institutions', id)}</strong></a>
        <h2>{t.more} {label('institutions', id)}</h2>
        <p>{t.gap}</p>
        {list(rightsFor(rights, id), t.empty)}
      </section>)}
    </>;
    return list(search(q), t.empty);
  };

  let body;
  if (page === 'officer' && right) body = (
    <section className="officer">
      <button onClick={() => history.back()}>{t.back}</button>
      <p lang="ur" dir="rtl" className="big">{right.sayToOfficer.ur}</p>
      <p lang="en" dir="ltr" className="big">{right.sayToOfficer.en}</p>
      <h2>{ref(right)}</h2><p lang="en" dir="ltr">{right.officialText}</p>
      {right.exceptions.map((e, i) => <p key={i}>{e[lang]}</p>)}
      {status(right)}
    </section>);
  else if (page === 'r' && right) body = (
    <article>
      <button onClick={() => history.back()}>{t.back}</button>
      <h2>{right.title[lang]}</h2>{status(right)}<p>{right.summary[lang]}</p>
      <button className="primary" onClick={() => { location.hash = `#/officer/${right.id}`; }}>{t.officer}</button>{' '}
      <button aria-pressed={saved.includes(right.id)} onClick={() => {
        const next = saved.includes(right.id) ? saved.filter(x => x !== right.id) : [...saved, right.id];
        setSaved(next); store('saved', JSON.stringify(next));
      }}>{saved.includes(right.id) ? t.unsave : t.save}</button>
      <h3>{t.say}</h3><blockquote>{right.sayToOfficer[lang]}</blockquote>
      <h3>{t.do}</h3><p>{right.guidance[lang]}</p>
      <h3>{t.ex}</h3>{right.exceptions.length ? right.exceptions.map((e, i) => <p key={i}>{e[lang]}</p>) : <p>{t.none}</p>}
      <h3>{t.law}</h3><p>{ref(right)}</p><p lang="en" dir="ltr">{right.officialText}</p>
      <h3>{t.complaint}</h3>{right.complaint ? <a href={right.complaint.url} target="_blank" rel="noreferrer">{right.complaint.name[lang]}</a> : <p>{t.noComplaint}</p>}
      <p><bdi dir="ltr">{right.jurisdictions.join(', ')}</bdi><br />{t.checked}: <bdi dir="ltr">{right.lastVerified}</bdi></p>
      <p><a href={right.source.url} target="_blank" rel="noreferrer">{t.src}</a></p>
      {right.amendment && <p><a href={right.amendment.url} target="_blank" rel="noreferrer">{t.gazette}</a></p>}
    </article>);
  else if (page === 'browse') {
    const kind = a as 'institutions' | 'situations' | 'categories';
    if (a === 'articles') body = <><h2>{t.articles}</h2>{list(byArticle, t.empty)}</>;
    else if (b && labels[kind]?.[b]) body = <><h2>{label(kind, b)}</h2>{kind === 'institutions' && <p>{t.gap}</p>}{list(kind === 'institutions' ? rightsFor(rights, b) : rights.filter(r => kind === 'categories' ? r.category === b : r.situations.includes(b)), t.empty)}</>;
    else body = <>
      <a className="row" href="#/browse/articles"><strong>{t.articles}</strong></a>
      {(['institutions', 'situations', 'categories'] as const).map(k => <section key={k}><h2>{t[k]}</h2>
        <div className="chips">{Object.keys(labels[k]).map(id => <a className="row" key={id} href={`#/browse/${k}/${id}`}>{label(k, id)}</a>)}</div></section>)}
    </>;
  }
  else if (page === 'saved') body = <><h2>{t.saved}</h2>{list(rights.filter(r => saved.includes(r.id)), t.noSaved)}</>;
  else if (page === 'about') body = <><h2>{t.about}</h2><p>{t.note}</p>
    {[...new Map(rights.map(r => [r.source.url, r.source])).values()].map(s => <p key={s.url} lang="en" dir="ltr"><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a><br />{s.publisher} {s.editionDate}</p>)}</>;
  else body = <><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.find} aria-label={t.find} />{results()}</>;

  return (
    <main>
      <header>
        <div><h1>{t.name}</h1><p>{t.tag}</p></div>
        <button lang={lang === 'en' ? 'ur' : 'en'} onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}>{t.other}</button>
      </header>
      <nav>{([['', t.home], ['browse', t.browse], ['saved', t.saved], ['about', t.about]]).map(([p, name]) =>
        <a key={p} href={`#/${p}`} aria-current={page === p ? 'page' : undefined}>{name}</a>)}</nav>
      {body}
      <footer>{t.note}</footer>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
