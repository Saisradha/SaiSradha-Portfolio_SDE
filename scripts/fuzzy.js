export const normalizeTerm = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^a-z0-9]+/g,' ').trim();

// Exact matches outrank prefixes and ordered subsequences. Gaps cost points.
export function rank(term, label) {
  if (!term) return 0;
  const query = normalizeTerm(term), text = normalizeTerm(label);
  if (!query) return -1;
  if (text === query) return 1000;
  if (text.startsWith(query)) return 750 - text.length;
  if (text.includes(query)) return 540 - text.indexOf(query) - text.length;
  let prev = -1, score = 200;
  for (const char of query.replaceAll(' ','')) {
    const at = text.indexOf(char, prev + 1);
    if (at === -1) return -1;
    score -= (at - prev - 1) * 2;
    if (!at || text[at - 1] === ' ') score += 8;
    if (at === prev + 1) score += 4;
    prev = at;
  }
  return Math.max(1,score-text.length);
}
