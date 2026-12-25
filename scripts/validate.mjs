import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const read = f => JSON.parse(fs.readFileSync(new URL('../content/' + f, import.meta.url)));
const str = v => typeof v === 'string' && v.trim() !== '';
const date = v => str(v) && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const url = v => str(v) && v.startsWith('https://');
const both = v => str(v?.en) && str(v?.ur);
const list = (v, ok) => Array.isArray(v) && v.length > 0 && v.every(ok);

export function validate(records, tax, release = false) {
  if (!Array.isArray(records) || !records.length) return ['rights.json must be a non-empty array'];
  const errors = [], ids = new Set();
  records.forEach((r, i) => {
    const check = (ok, field) => { if (!ok) errors.push(`${r?.id ?? 'record ' + i}: invalid or missing ${field}`); };
    check(str(r?.id) && !ids.has(r.id), 'unique id'); ids.add(r?.id);
    for (const k of ['title', 'summary', 'sayToOfficer', 'guidance']) check(both(r?.[k]), k);
    check(Array.isArray(r?.exceptions) && r.exceptions.every(both), 'exceptions');
    check(str(r?.reference?.law) && str(r?.reference?.provision), 'reference');
    check(str(r?.officialText), 'officialText');
    check(list(r?.jurisdictions, j => ['PK','PB','SD','KP','BL','ICT','GB','AJK'].includes(j)), 'jurisdictions');
    check(str(r?.source?.title) && str(r?.source?.publisher) && url(r?.source?.url) && date(r?.source?.accessed), 'source');
    check(['constitutional','statute','procedure'].includes(r?.kind), 'kind');
    check(!r?.amendment || (str(r.amendment.title) && url(r.amendment.url) && date(r.amendment.gazetteDate)), 'amendment');
    check(date(r?.lastVerified), 'lastVerified');
    const v = r?.verification;
    check(['needs-legal-review','source-verified','lawyer-reviewed'].includes(v?.status) && str(v?.note), 'verification (drafts cannot be published)');
    if (v?.status === 'lawyer-reviewed') check(str(v.reviewedBy) && date(v.reviewedOn), 'reviewedBy/reviewedOn');
    check(!r?.complaint || (both(r.complaint.name) && url(r.complaint.url)), 'complaint');
    if (release) check(['source-verified','lawyer-reviewed'].includes(v?.status), 'verification (required for release)');
    check(list(r?.institutions, x => x in tax.institutions), 'institutions');
    check(list(r?.situations, x => x in tax.situations), 'situations');
    check(r?.category in tax.categories, 'category');
    check(list(r?.keywords, str), 'keywords');
  });
  return errors;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = validate(read('rights.json'), read('taxonomy.json'), process.argv.includes('--release'));
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('Legal content structure OK');
}
