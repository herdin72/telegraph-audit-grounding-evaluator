const assert = require('assert');
const fs = require('fs');
const { scoreAuditAnswer } = require('../src/scorer');
const cases = fs.readFileSync(__dirname + '/../data/pool-material.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l));
let pass = 0;
for (const c of cases) {
  const g = scoreAuditAnswer(c.good, c.truth), b = scoreAuditAnswer(c.bad, c.truth);
  assert(g.score > b.score, `${c.id}: good ${g.score} should beat bad ${b.score}`);
  pass++;
}
console.log(`OK ${pass}/${cases.length} cases: grounded answers outscore hallucinated ones`);
