'use server';
/**
 * Approve or retire a Dance8 clip from the local studio. The same rule as
 * `npm run dance8 -- approve-clip/retire-clip`: it goes through
 * pipeline.setClipStatus, approving needs the owner's drift score (0 to 1).
 * Refused without the admin session or unless the studio is enabled, so a production build can never
 * change the library.
 */
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { COOKIE_NAME, verifySessionCookie } from '@/lib/adminAuth';
import { setClipStatus } from '@/lib/dance8/pipeline';
import { libraryRoot, SLUG, studioEnabled } from '@/lib/dance8/studio';

export interface ClipActionState { ok: boolean; message: string }

export async function changeClip(_prev: ClipActionState, form: FormData): Promise<ClipActionState> {
  const store = await cookies();
  if (!(await verifySessionCookie(store.get(COOKIE_NAME)?.value))) return { ok: false, message: 'Sign in at /admin/login first.' };
  if (!studioEnabled()) return { ok: false, message: 'The studio is off.' };
  const song = String(form.get('song') ?? '');
  const clip = String(form.get('clip') ?? '');
  const status = String(form.get('status') ?? '');
  if (!SLUG.test(song) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(clip)) return { ok: false, message: 'Unknown song or clip.' };
  if (status !== 'approved' && status !== 'retired') return { ok: false, message: 'Unknown action.' };
  let drift: number | undefined;
  if (status === 'approved') {
    const raw = String(form.get('drift') ?? '').trim();
    drift = raw === '' ? NaN : Number(raw);
    if (!(drift >= 0 && drift <= 1)) return { ok: false, message: 'Give your drift score from 0 (matches the references) to 1 (unrecognisable).' };
  }
  const notes: string[] = [];
  try {
    setClipStatus({ library: libraryRoot(), log: (l) => notes.push(l) }, song, clip, status, drift);
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not change the clip.' };
  }
  revalidatePath(`/admin/dance8/${song}`);
  return { ok: true, message: notes.join(' ') || `${clip} is now ${status}` };
}
