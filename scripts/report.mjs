import fs from 'node:fs';
const r = JSON.parse(fs.readFileSync('content/rights.json'));
const table = (head, row) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n` + r.map(x => `| ${row(x).join(' | ')} |`).join('\n') + '\n';
fs.writeFileSync('docs/SOURCE_REGISTER.md', '# Legal source register\n\n' + table(['ID','Provision','Source','Edition','Accessed','Amendment Gazette'], x => [x.id, x.reference.provision, x.source.url, x.source.editionDate ?? '-', x.source.accessed, x.amendment?.url ?? '-']));
fs.writeFileSync('docs/REVIEW_STATUS.md', '# Legal review status\n\n' + table(['ID','Status','Last verified','Reviewer'], x => [x.id, x.verification.status, x.lastVerified, x.verification.reviewedBy ?? 'none']));
