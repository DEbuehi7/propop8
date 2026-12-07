/**
 * GET /api/dance8/media?song=&kind=clip|render|split&name=
 * Streams one video from the Stuttr library to the local Dance8 studio, with
 * byte ranges so the player can seek. Admin session first (401), then 404 unless the studio is enabled
 * (DANCE8_STUDIO=local under `next dev`); only files lib/dance8/studio
 * mediaPath() allows are ever opened.
 */
import { createReadStream, statSync } from 'node:fs';
import { Readable } from 'node:stream';
import { denyUnlessAdmin } from '@/lib/adminGuard';
import { libraryRoot, mediaPath, studioEnabled } from '@/lib/dance8/studio';

export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };

export async function GET(request: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  if (!studioEnabled()) return new Response('Not found', { status: 404 });
  const q = new URL(request.url).searchParams;
  const p = mediaPath(libraryRoot(), q.get('song') ?? '', q.get('kind') ?? '', q.get('name') ?? '');
  if (!p) return new Response('Not found', { status: 404 });
  const size = statSync(p).size;
  const type = TYPES[p.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream';
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    const body = Readable.toWeb(createReadStream(p, { start, end })) as ReadableStream;
    return new Response(body, {
      status: 206,
      headers: { 'Content-Type': type, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' },
    });
  }
  const body = Readable.toWeb(createReadStream(p)) as ReadableStream;
  return new Response(body, { headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' } });
}
