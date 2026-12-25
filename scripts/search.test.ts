import { test } from 'node:test';
import assert from 'node:assert/strict';
import rights from '../content/rights.json';
import tax from '../content/taxonomy.json';
import { createSearch, matchDepartments, rightsFor } from '../src/search';
import { validate } from './validate.mjs';
import type { Right } from '../src/types';

const search = createSearch(rights as Right[], tax);
const A = 'const-10-1', M = 'const-10-2', T = 'const-14-2', F = 'const-10a', I = 'const-19a', E = 'const-25a';
const cases: [string, string[]][] = [
  ['police arrest lawyer', [A]], ['polis giraftari vakeel', [A]], ['girftari wakil', [A]],
  ['پولیس گرفتاری وکیل', [A]], ['گرفتاري وكيل', [A]], ['can police torture me', [T]],
  ['police ka tashaddud', [T]], ['maar peet', [T]], ['magistrate 24 hours', [M]], ['۲۴ گھنٹے مجسٹریٹ', [M]],
  ['fair trial', [F]],  ['school fees', [E]], ['بچہ تعلیم', [E]], ['taleem', [E]],
  ['magistrate torture', []], ['property dispute', []], ['electricity bill', ['wm']], ['FIR', ['crpc-154', 'crpc-22a']], ['ایف آئی آر', ['crpc-154', 'crpc-22a']], ['rishwat', []], ['رشوت', []]
];
for (const [query, ids] of cases) test(query, () =>
  assert.deepEqual(search(query).map(r => r.id).sort(), [...ids].sort()));
test('police, thana and Urdu agree', () => {
  const n = search('police').length; assert.ok(n >= 5);
  for (const q of ['thana', 'پولیس', 'تھانہ']) assert.equal(search(q).length, n, q);
});

test('information searches include the constitutional right and federal RTI guidance', () => {
  for (const q of ['maloomat', 'how to get information']) {
    const ids = search(q).map(r => r.id);
    assert.ok(ids.includes(I), q);
    assert.ok(ids.includes('rti-14') || ids.includes('rti-federal-no-reason') || ids.includes('rti-federal-deadline'), q);
  }
});

test('title match ranks first', () => assert.equal(search('information')[0].id, I));
test('release validation rejects unreviewed records', () => {
  assert.ok(validate([{ ...rights[0], verification: { status: 'needs-legal-review', note: 'x' } }], tax, true).length);
  const reviewed = { ...rights[0], verification: { status: 'source-verified', note: 'fixture', reviewedBy: 'Test Fixture', reviewedOn: '2026-01-01' } };
  assert.deepEqual(validate([reviewed], tax, true), []);
  for (const bad of ['reference', 'source', 'jurisdictions', 'summary'])
    assert.ok(validate([{ ...reviewed, [bad]: undefined }], tax, true).length, bad);
});
test('validator accepts content, rejects incomplete and draft', () => {
  assert.deepEqual(validate(rights, tax), []);
  assert.ok(validate([{ ...rights[0], lastVerified: '' }], tax).length);
  assert.ok(validate([{ ...rights[0], verification: { status: 'draft', note: 'x' } }], tax).length);
});

const depts: [string, string][] = [['thana', 'police'], ['تھانہ', 'police'], ['police station', 'police'], ['rights in police station', 'police'], ['hospital', 'hospital'], ['ہسپتال', 'hospital'], ['aspatal', 'hospital'],
  ['FBR', 'fbr'], ['tax office', 'fbr'], ['income tax office', 'fbr'], ['NADRA', 'nadra'], ['shanakhti card', 'nadra'], ['CNIC office', 'nadra'], ['CNIC renewal', 'nadra'], ['jail', 'prison'], ['patwari', 'land'],
  ['DC office', 'dc'], ['bijli ka bill', 'electricity'], ['sui gas', 'gas'], ['pani', 'water'], ['mazdoor', 'labour'], ['پاسپورٹ', 'passport'], ['driving license', 'transport']];
for (const [q, id] of depts) test(`department: ${q}`, () => {
  assert.ok(matchDepartments(q, tax).includes(id));
  assert.ok(rightsFor(rights as Right[], id).length > 0);
});
test('province rules stay labelled', () => assert.deepEqual(rights.find(r => r.id === 'medical-sd')!.jurisdictions, ['SD']));

test('every searchable department shows general constitutional protections', () => {
  for (const id of Object.keys(tax.institutions)) {
    const applicable = rightsFor(rights as Right[], id);
    assert.ok(applicable.some(r => r.id === 'const-4-1'), `Article 4 missing for ${id}`);
    assert.ok(applicable.some(r => r.id === 'const-25-equality'), `Article 25 missing for ${id}`);
  }
});

test('major department aliases resolve to the expected institution', () => {
  const cases: [string, string][] = [
    ['FIA', 'fia'], ['traffic police', 'traffic_police'], ['Rescue 1122', 'rescue'],
    ['Election Commission', 'election'], ['Union Council', 'union_council'],
    ['patwari office', 'land'], ['Pakistan Railways', 'railway'],
    ['EOBI', 'eobi'], ['food authority', 'food_authority'], ['KPPSC', 'public_service_commission']
  ];
  for (const [query, id] of cases) assert.ok(matchDepartments(query, tax).includes(id), query);
});
