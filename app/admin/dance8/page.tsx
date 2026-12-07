/**
 * /admin/dance8 — the local Dance8 studio: every song in the Stuttr library that
 * Dance8 has planned or rendered. Behind the admin sign-in (proxy.ts), and only under
 * `next dev` with DANCE8_STUDIO=local; otherwise 404 (see lib/dance8/studio.ts).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DISPLAY, MONO, PALETTE, cardStyle, eyebrowTab, headingStyle } from '@/lib/chaosTokens';
import { libraryRoot, listSongs, studioEnabled } from '@/lib/dance8/studio';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dance8 studio (local)', robots: { index: false, follow: false } };

export default function Dance8Studio() {
  if (!studioEnabled()) notFound();
  const library = libraryRoot();
  const songs = listSongs(library);
  return (
    <main style={{ background: PALETTE.void, color: PALETTE.body, fontFamily: DISPLAY, minHeight: '100vh' }}>
      <section style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 20px' }}>
        <span style={eyebrowTab}>Dance8 // local studio</span>
        <h1 style={{ ...headingStyle, marginTop: 16 }}>Songs</h1>
        <p style={{ fontFamily: MONO, fontSize: 12, color: PALETTE.label, marginTop: 6 }}>{library}</p>
        {songs.length === 0 ? (
          <p style={{ marginTop: 24 }}>No planned songs here yet. Run <code>npm run stuttr -- analyze &lt;song&gt;</code> and <code>npm run dance8 -- plan &lt;song&gt;</code> first.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginTop: 24 }}>
            {songs.map((s) => (
              <Link key={s.id} href={`/admin/dance8/${s.id}`} style={{ ...cardStyle, padding: 16, textDecoration: 'none', color: PALETTE.body, display: 'block' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright }}>{s.id}</div>
                <div style={{ fontFamily: MONO, fontSize: 12, color: PALETTE.label, marginTop: 6 }}>
                  {s.planned ? 'planned' : 'not planned'} · {s.clips} clips · {s.renders} renders
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
