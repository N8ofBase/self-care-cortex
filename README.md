# Self-Care Cortex

Become a N.E.W. person through **Nutrition, Exercise, and Wisdom**. A Prism Cortex app.

A mobile-first, offline-first PWA. Everything in v1 runs on the phone: content is bundled JSON,
personal data (pantry, shopping list, journal, water) stays in IndexedDB on the device.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # content spec validation + pantry matching tests
npm run build    # production build in dist/ (with service worker + manifest)
```

## Deploy

AWS Amplify Hosting, push-to-deploy from `main`. `amplify.yml` runs the tests, then the build.
In the Amplify console, add a rewrite so app routes work on refresh:
source `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webmanifest)$)([^.]+$)/>`, target `/index.html`, type `200 (Rewrite)`.

## Content

All app content lives in `src/content/data/*.json` and follows the
**Self-Care Cortex content format spec v2** exactly (see `docs/content-format-spec.md`).
Each file is an array of items. IDs use type prefixes (`rec-`, `ex-`, `wo-`, `med-`, `aff-`, `tip-`, `mp-`, `pg-`).
`npm test` fails if any item breaks the spec, an ID repeats, or a link (workout to exercise, meal plan to recipe) points nowhere.

## Meditation music (spec v2)

A meditation can carry a `music` cue sheet. When its `track_id` is set (e.g. `snd-528-stillness-10`), that track
plays softly under the meditation. Put the file at `public/audio/music/<track_id>.mp3`, or list it with a title in
`src/content/media.ts`. Recorded voice versions of meditations are registered in the same file.

## Layout

```
src/
  content/       spec types, validator, loader, data/*.json
  lib/           pantry matching, shopping list, daily picks
  hooks/         live Dexie queries, countdown timer
  screens/       Today, Eat, Move, Be Still, Journal, players
  db.ts          on-device IndexedDB (Dexie)
public/icons/    PWA icons from the logo
```

## Path to app stores

The build output in `dist/` is what Capacitor wraps later. Swap in Capacitor Local Notifications
for background water reminders, and Capacitor SQLite if IndexedDB storage limits become a concern.
