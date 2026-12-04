# tagtag videos

Two animated videos, each in portrait and landscape, rendered from HTML scenes.

| File | Size | Length | Purpose |
| --- | --- | --- | --- |
| `out/tagtag-demo-portrait.mp4` | 1080 × 1920 | 1:28 | Captioned product walkthrough |
| `out/tagtag-demo-landscape.mp4` | 1920 × 1080 | 1:28 | Captioned product walkthrough |
| `out/tagtag-marketing-portrait.mp4` | 1080 × 1920 | 0:39 | Brand piece for social |
| `out/tagtag-marketing-landscape.mp4` | 1920 × 1080 | 0:39 | Brand piece for social |

All four are 60 fps H.264 (BT.709) with a silent AAC track. Add music or a voice
track in an editor if wanted.

## What is real and what is drawn

- App screens are recreated in HTML from the Unity UI: the colours come from
  `Paper.uss`, the type and Taggi artwork are the app's own files, and the login
  screen plays the app's own Taggi clip. They are not screen recordings.
- The camera view is an illustration. No AR footage is simulated.
- The demo carries an on-screen "Illustrated walkthrough" note for these reasons.
- Place names, the note text, and sticker counts are sample content.
- The demo states that the Sepolia souvenir is optional and switched off, in line
  with [feature readiness](../FEATURE_READINESS.md).

The demo is not the ETHGlobal submission recording.
[DEMO_VIDEO.md](../submission/DEMO_VIDEO.md) still applies: that upload needs
real device capture and a spoken voice. This walkthrough can open or close it.

## Rebuild

Needs Node 20+, FFmpeg, and Chrome or `chrome-headless-shell` (set `CHROME_PATH`
if neither is found automatically).

```sh
cd docs/video
npm install
node render.mjs                                   # all four videos
node render.mjs --video marketing --orient portrait
node render.mjs --still 5,20,40                   # PNG stills in .cache/stills
node render.mjs --serve                           # live preview, add ?play to the URL
```

`--fps` (default 60) and `--workers` (default 4) are optional.

## How it works

`src/app.js` builds the stage and one paused [GSAP](https://gsap.com) timeline
per video. `render.mjs` serves the repository locally, calls `window.__seek(t)`
for every frame in headless Chrome, and encodes the screenshots with FFmpeg, so
a render is repeatable and never depends on playback speed.

| File | Holds |
| --- | --- |
| `src/app.js` | Phone screens, gestures, captions, and both timelines (`buildDemo`, `buildMarketing`) |
| `src/art.js` | The two camera illustrations, the street map, and the ink star |
| `src/styles.css` | Paper, ink, and die-cut styling for the stage and the phone |
| `render.mjs` | Frame capture and encoding |

Motion follows `DESIGN.md`: 320 ms arrivals, 200 ms exits, a restrained spring,
the hanging-sign swing, and the star burst on celebrations. Portrait and
landscape share every scene; only the stage layout differs.
