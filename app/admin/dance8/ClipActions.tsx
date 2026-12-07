'use client';
import { useActionState } from 'react';
import { changeClip, type ClipActionState } from './actions';
import { MONO, PALETTE } from '@/lib/chaosTokens';

const btn = (color: string): React.CSSProperties => ({
  fontFamily: MONO, fontSize: 12, padding: '6px 10px', borderRadius: 6, cursor: 'pointer',
  background: 'transparent', color, border: `1px solid ${color}`,
});

export default function ClipActions({ song, clip, status }: { song: string; clip: string; status: string }) {
  const [state, act, pending] = useActionState<ClipActionState, FormData>(changeClip, { ok: true, message: '' });
  return (
    <form action={act} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
      <input type="hidden" name="song" value={song} />
      <input type="hidden" name="clip" value={clip} />
      <label style={{ fontFamily: MONO, fontSize: 12, color: PALETTE.label }}>
        drift{' '}
        <input name="drift" inputMode="decimal" placeholder="0–1" aria-label="Drift score from 0 to 1"
          style={{ width: 56, fontFamily: MONO, fontSize: 12, background: '#0b0b10', color: PALETTE.bright, border: `1px solid ${PALETTE.label}`, borderRadius: 4, padding: '4px 6px' }} />
      </label>
      <button type="submit" name="status" value="approved" disabled={pending} style={btn('#4ade80')}>Approve</button>
      <button type="submit" name="status" value="retired" disabled={pending || status === 'retired'} style={btn('#f87171')}>Retire</button>
      {state.message && <span role="status" style={{ fontSize: 12, color: state.ok ? PALETTE.label : '#fca5a5' }}>{state.message}</span>}
    </form>
  );
}
