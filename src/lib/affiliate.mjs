export function buildAmazonUrl(searchQuery, tag = '') {
  const params = new URLSearchParams({ k: String(searchQuery || '').trim() });
  const cleanTag = String(tag || '').trim();
  if (/^[a-zA-Z0-9_-]{1,64}$/.test(cleanTag)) {
    params.set('tag', cleanTag);
  }
  return `https://www.amazon.com/s?${params.toString()}`;
}
