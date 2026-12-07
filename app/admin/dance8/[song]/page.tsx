/**
 * /admin/dance8/<song> — one song in the local Dance8 studio: its plan (tempo and
 * sections from the cue map), every clip with a player and approve/retire,
 * the renders, and the KIRTLED split-screen previews. Shows what the Dance8
 * commands wrote; the only change it can make is a clip's approval, through
 * the same function the CLI uses.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DISPLAY, MONO, PALETTE, cardStyle, eyebrowTab, headingStyle, utilityLabel } from '@/lib/chaosTokens';
import { barsOf, libraryRoot, SLUG, songSummary, studioEnabled, type MediaFile } from '@/lib/dance8/studio';
import ClipActions from '../ClipActions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dance8 studio (local)', robots: { index: false, follow: false } };

const src = (song: string, kind: string, name: string) =>
  `/api/dance8/media?song=${encodeURIComponent(song)}&kind=${kind}&name=${encodeURIComponent(name)}`;
const mb = (b: number) => `${(b / 1e6).toFixed(1)} MB`;
const STATUS_COLOR: Record<string, string> = { approved: '#4ade80', draft: '#fbbf24', retired: '#f87171' };

function Videos({ song, files }: { song: string; files: MediaFile[] }) {
  if (!files.length) return <p style={{ color: PALETTE.label, marginTop: 8 }}>None yet.</p>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: 12, marginTop: 10 }}>
      {files.map((f) => (
        <div key={f.name} style={{ ...cardStyle, padding: 12 }}>
          <video controls preload="metadata" src={src(song, f.kind, f.name)} style={{ width: '100%', borderRadius: 6, background: '#000' }} />
          <div style={{ fontFamily: MONO, fontSize: 12, color: PALETTE.label, marginTop: 6 }}>
            {f.label} · {mb(f.bytes)} · {f.modified.slice(0, 16).replace('T', ' ')}
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function SongStudio({ params }: { params: Promise<{ song: string }> }) {
  if (!studioEnabled()) notFound();
  const { song } = await params;
  if (!SLUG.test(song)) notFound();
  const s = songSummary(libraryRoot(), song);
  const map = s.cuemap;
  const counts = s.clips.reduce<Record<string, number>>((a, c) => ((a[c.approvalStatus] = (a[c.approvalStatus] ?? 0) + 1), a), {});
  const bars = barsOf(map);
  return (
    <main style={{ background: PALETTE.void, color: PALETTE.body, fontFamily: DISPLAY, minHeight: '100vh' }}>
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 20px 80px' }}>
        <Link href="/admin/dance8" style={{ ...eyebrowTab, textDecoration: 'none' }}>← Dance8 // songs</Link>
        <h1 style={{ ...headingStyle, marginTop: 16 }}>{song}</h1>
        <p style={{ fontFamily: MONO, fontSize: 13, color: PALETTE.label, marginTop: 6 }}>
          {map ? `${s.bpm ?? '?'} BPM · ${bars} bars · ${map.cues.length} sections · ${map.aspect} · cue map ${map.approvalStatus}` : 'Not planned yet: npm run dance8 -- plan ' + song}
          {s.kirtledEvents !== null ? ` · ${s.kirtledEvents} KIRTLED events` : ''}
        </p>

        {map && (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright, marginTop: 28 }}>Sections</h2>
            <div style={{ display: 'flex', marginTop: 10, borderRadius: 6, overflow: 'hidden', border: `1px solid ${PALETTE.label}` }}>
              {map.cues.map((c) => (
                <div key={c.id} title={`${c.id}: bars ${c.startBar}–${c.endBar}, ${c.sceneId}`}
                  style={{ flex: c.endBar - c.startBar, padding: '8px 6px', borderRight: '1px solid #222', background: c.section.includes('chorus') ? '#3b1d2e' : '#15151d', minWidth: 0 }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: PALETTE.bright, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.id}</div>
                  <div style={{ fontFamily: MONO, fontSize: 10, color: PALETTE.label }}>{c.startBar}–{c.endBar}</div>
                </div>
              ))}
            </div>
          </>
        )}

        <h2 style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright, marginTop: 32 }}>
          Clips <span style={{ color: PALETTE.label, fontWeight: 500, fontSize: 14 }}>
            {Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(' · ') || 'none'}
          </span>
        </h2>
        {s.clips.length === 0 ? <p style={{ color: PALETTE.label, marginTop: 8 }}>No clips yet: npm run dance8 -- clips {song} &lt;folder&gt;</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12, marginTop: 10 }}>
            {s.clips.map((c) => (
              <div key={c.id} style={{ ...cardStyle, padding: 12 }}>
                {c.hasFile
                  ? <video controls preload="metadata" src={src(song, 'clip', c.file)} style={{ width: '100%', borderRadius: 6, background: '#000' }} />
                  : <div style={{ aspectRatio: '16 / 9', display: 'grid', placeItems: 'center', background: '#000', borderRadius: 6, color: PALETTE.label, fontSize: 12 }}>no file</div>}
                <div style={{ fontFamily: MONO, fontSize: 12, color: PALETTE.bright, marginTop: 8, wordBreak: 'break-all' }}>{c.id}</div>
                <div style={{ fontFamily: MONO, fontSize: 11, color: PALETTE.label, marginTop: 2 }}>
                  <span style={{ color: STATUS_COLOR[c.approvalStatus] }}>{c.approvalStatus}</span>
                  {' · '}{c.sceneId} · {c.camera} · {c.durationSec}s
                  {c.drift?.status === 'known' ? ` · drift ${c.drift.driftScore}` : ''}
                </div>
                <ClipActions song={song} clip={c.id} status={c.approvalStatus} />
              </div>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright, marginTop: 32 }}>Renders</h2>
        <Videos song={song} files={s.renders} />

        <h2 style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright, marginTop: 32 }}>KIRTLED split screens</h2>
        <p style={{ ...utilityLabel, marginTop: 4 }}>From scripts/dance8/kirtled_split, take folders in {song}/dance8/kirtled/</p>
        <Videos song={song} files={s.splits} />
      </section>
    </main>
  );
}
