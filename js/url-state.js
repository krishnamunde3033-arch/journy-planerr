// url-state.js
export function readQuery(search) {
  if (!search) return null;
  const p = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const keys = ['from', 'to', 'date', 'time'];
  if (!keys.some((k) => p.has(k))) return null;
  return Object.fromEntries(keys.map((k) => [k, p.get(k) || '']));
}
export function toSearch(query) {
  const keys = ['from', 'to', 'date', 'time'];
  const parts = keys
    .filter(
      (k) => query[k] !== undefined && query[k] !== null && query[k] !== '',
    )
    .map(
      (k) =>
        `${encodeURIComponent(k)}=${encodeURIComponent(query[k]).replace(/%3A/gi, ':')}`,
    );
  return parts.length ? `?${parts.join('&')}` : '';
}
