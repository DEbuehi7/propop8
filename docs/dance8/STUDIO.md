# Dance8 studio (local)

A private page on your laptop for Dance8: every song Dance8 has planned, its sections, its clips with a player and approve/retire buttons, its renders, and the KIRTLED split-screen previews.

It only shows what the Dance8 commands wrote into your Stuttr library. The one change it can make is a clip's approval, through the same function as `npm run dance8 -- approve-clip` and `retire-clip`. Approving still needs your drift score (0 = matches the references, 1 = unrecognisable).

## Open it

```bash
DANCE8_STUDIO=local npm run dev
```

Then open http://localhost:3000/admin/dance8 and sign in with your admin password, as for the rest of /admin. It reads `~/StuttrLibrary`, or `$STUTTR_LIBRARY` if set.

## Where it is off

- Without the admin sign-in, the pages send you to the login and the video route returns 401.
- Without `DANCE8_STUDIO=local`, the pages and the video route return 404.
- On any production build, including the Netlify site, they always return 404, whatever the environment says.
- It is not in the sitemap and asks search engines not to index it.

## What it plays

Only videos in a song's own Dance8 folders: `dance8/clips/`, `dance8/renders/` and `dance8/kirtled/<take>/out/`. Any other path, including links that lead outside the song's Dance8 folder, returns 404.
