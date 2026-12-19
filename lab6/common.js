export const PAYLOAD_MAGIC = 'LAB6_V3';

export const PORTS = { obj2: 50002, obj3: 50003 };
export const TABLE_COLS = 5;
export const CLIP_MAGIC = 'LAB6_V3';

export const validateParams = (n, min, max) =>
  Number.isInteger(n) && n >= 2 && Number.isFinite(min) && Number.isFinite(max) && min <= max;

export const toNumbers = (list) => list.map(Number).filter(Number.isFinite);

export function formatPayload(nonce, values) {
  const body = values.map((v) => v.toFixed(8)).join(' ');
  return `${PAYLOAD_MAGIC} ${values.length} ${nonce} ${body}`;
}

export function parseClipPayload(raw, expectedN, expectedNonce) {
  const parts = String(raw ?? '').trim().split(/\s+/).filter(Boolean);
  const hasHeader = parts.length >= 4 && parts[0] === PAYLOAD_MAGIC;

  if (!hasHeader) {
    return { nonce: '', matched: false, values: toNumbers(parts) };
  }

  const nonce = parts[2];
  const values = toNumbers(parts.slice(3));
  const matched =
    (!expectedNonce || nonce === expectedNonce) &&
    (!expectedN || values.length === expectedN);

  return { nonce, matched, values };
}
