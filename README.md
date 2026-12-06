# workout-plan

A small installable web app (PWA) with my weekly gym plan: Day A, Day B, a home alternative, and daily neck and back mobility. Each exercise has a looping animated figure, sets, form cues and a YouTube search link. Arabic and English.

## Weekly update

Only `plan.json` changes week to week. The service worker fetches it network-first, so the installed app picks up the new plan the next time the phone is online.

## Files

- `index.html`, `app.js` — app shell and rendering
- `anim.js` — pose-based SVG animations, one entry per exercise (`anim` key in `plan.json`)
- `plan.json` — the week's plan (tabs, exercises, cues)
- `sw.js`, `manifest.webmanifest`, icons — PWA install and offline support

When a new exercise needs a new animation, add a figure in `anim.js` and bump `VERSION` in `sw.js`.
