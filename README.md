# workout-plan

A small installable web app (PWA) with my weekly gym plan: Day A, Day B, a home alternative, and daily neck and back mobility. Each exercise has a looping animated figure, sets, form cues and a YouTube search link. Arabic and English.

## Weekly update

Only the data files change week to week: `plan.json` for training and `nutrition.json` for food. The service worker fetches both network-first, so the installed app picks up a new week the next time the phone is online.

The app has two sections, Training and Nutrition, switched at the top. `#nutrition` in the URL opens Nutrition directly.

## nutrition.json

```
{ "schema": 1, "week": 1, "updated": "YYYY-MM-DD",
  "intro": {ar, en},
  "days": [ { "id": "mon", "date": "YYYY-MM-DD", "label": {ar, en}, "sub": {ar, en},
              "meals": [ { "meal": {ar, en}, "time": {ar, en}, "note": {ar, en}?,
                           "items": [ { "food": {ar, en}, "amount": {ar, en}, "note": {ar, en}? } ] } ] } ],
  "rules": [ {ar, en} ] }
```

`date` is optional; the day matching today's date is selected when the app opens. Each meal groups several food rows so the table shows one meal block with its foods and amounts.

## Files

- `index.html`, `app.js` — app shell and rendering
- `anim.js` — pose-based SVG animations, one entry per exercise (`anim` key in `plan.json`)
- `plan.json` — the week's training plan (tabs, exercises, cues)
- `nutrition.json` — the week's meal plan
- `sw.js`, `manifest.webmanifest`, icons — PWA install and offline support

When a new exercise needs a new animation, add a figure in `anim.js` and bump `VERSION` in `sw.js`.
