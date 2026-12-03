const STOP_WORDS = new Set(`acest aceasta aceste acesti acestor acolo acum aici asupra astazi pentru despre dintre intr intr-o intr-un care cand cum daca dupa este sunt fost fi fara prin peste intre unui unei unor toate toti la de din si sau cu pe in un o se sa ce ca mai nu au are iar dar vor noi noua ziua zilei judet judetul oras orasul local locale romania roman romanesc romaneasca 2024 2025 2026 2027 amenzi controale bateria autonomie autonomia incarcare stoc persoane retinute arest preventiv cod galben vremea horoscop zilnic program bilete vizita vizite planifici vezi inainte centru palatului culturii`.split(' '));

function words(title) {
  return new Set(String(title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g)?.filter(word => word.length >= 4 && !STOP_WORDS.has(word) && !/^\d+$/.test(word)) || []);
}

function phrases(title) {
  const tokens = String(title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
  const result = new Set();
  for (let i = 0; i < tokens.length - 2; i++) {
    if (tokens.slice(i, i + 3).every(token => token.length >= 4 && !STOP_WORDS.has(token))) result.add(tokens.slice(i, i + 3).join(' '));
  }
  return result;
}

/** Return only strongly related, published editorial articles from this site. */
export function getRelatedPosts(current, posts, limit = 3) {
  if (!current?.slug || !current?.title || !Array.isArray(posts)) return [];
  const candidates = posts.filter(post => post?.slug && post?.title && post.slug !== current.slug && !post.isPromo && ![].concat(post.tags || []).some(tag => /^recomandare(?: partener)?$/i.test(String(tag).trim())));
  const tokenSets = candidates.map(post => words(post.title));
  const phraseSets = candidates.map(post => phrases(post.title));
  const frequency = new Map();
  const phraseFrequency = new Map();
  for (const tokens of tokenSets) for (const token of tokens) frequency.set(token, (frequency.get(token) || 0) + 1);
  for (const items of phraseSets) for (const phrase of items) phraseFrequency.set(phrase, (phraseFrequency.get(phrase) || 0) + 1);
  const currentWords = words(current.title);
  const currentPhrases = phrases(current.title);
  const maxFrequency = Math.max(12, Math.floor(candidates.length * 0.025));
  const maxPhraseFrequency = Math.max(5, Math.floor(candidates.length * 0.005));
  return candidates.map((post, index) => {
    const shared = [...currentWords].filter(token => tokenSets[index].has(token) && (frequency.get(token) || 0) <= maxFrequency);
    const sharedPhrases = [...currentPhrases].filter(phrase => phraseSets[index].has(phrase) && (phraseFrequency.get(phrase) || 0) <= maxPhraseFrequency);
    const unionSize = new Set([...currentWords, ...tokenSets[index]]).size;
    const overlap = unionSize ? shared.length / unionSize : 0;
    if (shared.length < 2 || !sharedPhrases.length || overlap > 0.9) return null;
    const score = shared.reduce((sum, token) => sum + Math.log(1 + candidates.length / (frequency.get(token) || 1)), 0)
      + sharedPhrases.reduce((sum, phrase) => sum + Math.log(1 + candidates.length / (phraseFrequency.get(phrase) || 1)), 0)
      + (post.cate && post.cate === current.cate ? 1 : 0);
    return { post, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score || String(b.post.date || '').localeCompare(String(a.post.date || ''))).slice(0, limit).map(({ post }) => ({ slug: post.slug, title: post.title }));
}
