/**
 * app/sample-review/page.tsx
 * ----------------------------------------------------------------------------
 * The public sample of the $199 Rent Roll Integrity Review. Every figure on
 * this page is computed at build time by lib/rentRoll/review.ts from the
 * SYNTHETIC "Sample Court" file in lib/rentRoll/sample.ts (GOV-17: made-up
 * data is labelled; GOV-14: the engine computes, nothing here is typed in).
 * No real property, resident, owner or employer appears (GOV-16).
 *
 * Kept out of the sitemap for now: it is shared by link in outreach.
 */

import type { Metadata } from 'next';
import { PALETTE, MONO, DISPLAY, hexA, cardStyle, panelStyle, utilityLabel, eyebrowTab, headingStyle, ctaStyle, sharedCss } from '@/lib/chaosTokens';
import { reviewRentRoll, CHECKS, type CheckGroup, type RentRollFinding } from '@/lib/rentRoll/review';
import { SAMPLE_RENT_ROLL_CSV, SAMPLE_AS_OF, SAMPLE_PROPERTY } from '@/lib/rentRoll/sample';

export const metadata: Metadata = {
  title: 'Sample Rent Roll Integrity Review — PropOps8',
  description: 'What the $199 Rent Roll Integrity Review looks like, run on a made-up 24-unit rent roll.',
  robots: { index: false },
};

const GROUPS: Array<{ id: CheckGroup; title: string }> = [
  { id: 'rents', title: 'Rents that do not match' },
  { id: 'lease_dates', title: 'Lease dates missing or impossible' },
  { id: 'unit_status', title: 'Unit status contradicts the row' },
  { id: 'charges', title: 'Charges that do not add up' },
  { id: 'file', title: 'Cells the review could not read' },
];

const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function SampleReviewPage() {
  const r = reviewRentRoll(SAMPLE_RENT_ROLL_CSV, SAMPLE_AS_OF);
  const s = r.summary;
  const byGroup = (g: CheckGroup): RentRollFinding[] => r.findings.filter((f) => CHECKS[f.code].group === g);
  const stats: Array<[string, string]> = [
    ['Units', String(s.units)],
    ['Occupied or on notice', String(s.occupied + s.notice)],
    ['Vacant', String(s.vacant)],
    ['Units to double-check', String(s.unitsFlagged)],
  ];

  return (
    <main style={{ background: PALETTE.void, color: PALETTE.body, fontFamily: DISPLAY, minHeight: '100vh' }}>
      <style>{sharedCss}</style>
      <section style={{ maxWidth: 900, margin: '0 auto', padding: '52px 20px 72px' }}>
        <span style={eyebrowTab}>PropOps8 // Sample report</span>

        <div role="note" style={{ ...panelStyle, marginTop: 20, padding: '12px 16px', border: `1px solid ${hexA('#fbbf24', 0.5)}`, background: hexA('#fbbf24', 0.08) }}>
          <span style={{ fontFamily: MONO, fontWeight: 700, letterSpacing: '0.12em', color: '#fcd34d', marginRight: 8 }}>SYNTHETIC</span>
          This sample uses a made-up property and made-up numbers. No real property, resident or owner is shown.
        </div>

        <h1 style={{ ...headingStyle, marginTop: 24 }}>Rent Roll Integrity Review</h1>
        <p style={{ marginTop: 10, color: PALETTE.label }}>
          {SAMPLE_PROPERTY} · rent roll as of {r.asOf} · review engine v{r.version}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 24 }}>
          {stats.map(([label, value]) => (
            <div key={label} style={{ ...cardStyle, padding: 16 }}>
              <div style={utilityLabel}>{label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: PALETTE.bright, marginTop: 6 }}>{value}</div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 12, fontSize: 14, color: PALETTE.label }}>
          {s.rowsRead} rows read. Rent charged as listed in the file: {money(s.totalRentCharged)} (including any duplicate rows).
        </p>

        {GROUPS.map(({ id, title }) => {
          const items = byGroup(id);
          if (id === 'file' && items.length === 0) return null;
          return (
            <div key={id} style={{ marginTop: 32 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright }}>
                {title} <span style={{ color: PALETTE.label, fontWeight: 500 }}>({items.length})</span>
              </h2>
              {items.length === 0 ? (
                <p style={{ marginTop: 8, color: PALETTE.label }}>Nothing found.</p>
              ) : (
                <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
                  {items.map((f) => (
                    <div key={`${f.row}-${f.code}`} style={{ ...cardStyle, padding: 14 }}>
                      <div style={{ fontFamily: MONO, fontSize: 12, color: PALETTE.cyan }}>
                        Unit {f.unit} · row {f.row}
                      </div>
                      <div style={{ marginTop: 4, fontWeight: 700, color: PALETTE.bright }}>{CHECKS[f.code].title}</div>
                      <div style={{ marginTop: 2, fontSize: 14 }}>{f.detail}</div>
                      <div style={{ marginTop: 6, fontSize: 14, color: PALETTE.label }}>Double-check: {CHECKS[f.code].doubleCheck}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ ...panelStyle, marginTop: 40, padding: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: PALETTE.bright }}>What this review is, and is not</h2>
          <ul style={{ marginTop: 10, paddingLeft: 18, lineHeight: 1.6, fontSize: 15 }}>
            <li>Every item comes from arithmetic and date checks on your own export. Nothing is estimated.</li>
            <li>It lists what to double-check. It does not tell you a figure is wrong until you compare it with the lease or ledger.</li>
            <li>It is not legal, tax or accounting advice, and it does not promise any dollar result.</li>
            <li>Send the export with tenant names removed. Unit numbers are enough.</li>
          </ul>
        </div>

        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: PALETTE.bright }}>Want this for your rent roll?</h2>
          <p style={{ marginTop: 8 }}>
            The review is $199 for one property. Email to ask for one; you will get a payment link and upload instructions before any work starts.
          </p>
          <a href="mailto:daniel@propops8.com?subject=Rent%20Roll%20Integrity%20Review" className="chaos-focus" style={{ ...ctaStyle(), display: 'inline-block', marginTop: 16 }}>
            Ask about a review
          </a>
        </div>
      </section>
    </main>
  );
}
