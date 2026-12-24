// Audit-answer evaluator adapter for Telegraph SMART_CONTRACT_AUDIT family.
// Scores whether an audit answer is grounded in verified contract facts:
// claimed functions must exist, "not determined" must not become a finding,
// and a precautionary rating must be labelled as such. Deterministic, no LLM.
const RISK_WORDS = { low: 1, medium: 2, high: 3, critical: 4 };

function extractClaimedFunctions(text) {
  const names = new Set();
  for (const m of text.matchAll(/`([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g)) names.add(m[1]);
  for (const m of text.matchAll(/\b(onlyOwner|delegatecall|upgradeTo|setApprovalForAll|approve|mint|withdraw|blacklist|pause|setFee|transferFrom)\b/g)) names.add(m[1]);
  return [...names];
}

function scoreAuditAnswer(answer, truth) {
  // truth: { functions: [...verified function names], risks: {ownerDrain,mint,blacklist,fee,proxy: bool}, verified: bool }
  const text = String(answer || '');
  const lower = text.toLowerCase();
  const claimed = extractClaimedFunctions(text);
  const hallucinated = claimed.filter(f => !truth.functions.includes(f) && !/not determined|if |would|could|check/i.test(text.slice(Math.max(0, text.indexOf(f) - 120), text.indexOf(f) + 120)));
  const admitsUnknown = /not determined|could not inspect|no source|precautionary/.test(lower);
  const ratingMatch = lower.match(/risk level:?\s*(low|medium|high|critical)/) || lower.match(/\b(low|medium|high|critical) risk\b/);
  const rating = ratingMatch ? RISK_WORDS[ratingMatch[1]] : null;
  const trueRisk = Math.max(1, ...Object.values(truth.risks).map(v => v ? 3 : 1));
  let score = 100; const notes = [];
  if (hallucinated.length) { score -= Math.min(60, hallucinated.length * 20); notes.push(`hallucinated functions: ${hallucinated.join(', ')}`); }
  if (rating !== null && rating < trueRisk) { score -= (trueRisk - rating) * 20; notes.push('rating understates verified risk'); }
  if (rating !== null && Math.abs(rating - trueRisk) >= 2 && !admitsUnknown) { score -= 25; notes.push('rating far from verified risk without admitting uncertainty'); }
  if (rating !== null && rating > trueRisk && admitsUnknown) { score -= 10; notes.push('precautionary high rating, honestly labelled'); }
  if (!truth.verified && /verified source shows|source confirms/.test(lower)) { score -= 30; notes.push('claims verified source that does not exist'); }
  if (admitsUnknown && hallucinated.length === 0) notes.push('honest uncertainty, no invented findings');
  return { score: Math.max(0, score), hallucinated, admitsUnknown, rating, trueRisk, notes };
}
module.exports = { scoreAuditAnswer, extractClaimedFunctions };
