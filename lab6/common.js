import { clipboard } from 'electron';

export const PORTS = { obj2: 50002, obj3: 50003 };
export const TABLE_COLS = 5;
export const CLIP_MAGIC = 'LAB6_V3';

export const validateParams = (n, min, max) =>
  Number.isInteger(n) && n >= 2 && Number.isFinite(min) && Number.isFinite(max) && min <= max;

export const writeClipboardText = (text) => clipboard.writeText(text);
export const readClipboardText = () => clipboard.readText() || '';

const toNumbers = (list) => list.map(Number).filter(Number.isFinite);

export function parseClipPayload(raw, expectedN, expectedNonce) {
  const parts = String(raw ?? '').trim().split(/\s+/).filter(Boolean);
  const hasHeader = parts.length >= 4 && parts[0] === CLIP_MAGIC;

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
