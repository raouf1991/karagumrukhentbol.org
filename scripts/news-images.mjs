import sharp from 'sharp';
import { createHash } from 'node:crypto';

export const MAX_PREVIEW_BYTES = 300 * 1024;
export async function makePreview(input) {
  const pipeline = sharp(input, { limitInputPixels: 40000000, failOn: 'error' })
    .rotate().flatten({ background: '#111111' })
    .resize(1200, 630, { fit: 'contain', background: '#111111' });
  for (const quality of [85, 78, 70, 60, 50, 40]) {
    const buffer = await pipeline.clone().jpeg({ quality, mozjpeg: true }).toBuffer();
    if (buffer.length <= MAX_PREVIEW_BYTES) return buffer;
  }
  throw new Error('Preview exceeds 300 KB');
}
export function previewName(id, buffer) {
  return `${id}-${createHash('sha256').update(buffer).digest('hex').slice(0, 16)}.jpg`;
}
export async function fetchImage(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || !['ukhnlbqjmulasfvgiqgn.supabase.co', 'karagumrukhentbol.org'].includes(parsed.hostname)) {
    throw new Error('News image must use the club website or its Supabase storage');
  }
  const response = await fetch(parsed, { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`Image download failed: ${response.status}`);
  const max = 10 * 1024 * 1024;
  if (Number(response.headers.get('content-length')) > max) throw new Error('Source image exceeds 10 MB');
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > max) throw new Error('Source image exceeds 10 MB');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
