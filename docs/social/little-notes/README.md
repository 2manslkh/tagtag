# Little notes from Taggi

Open [the calendar](index.html) locally. Each day has three draft slots in Singapore time. Select a date, use the player controls, and expand Music for the accent time in the video, the first track to try and two alternatives. The dates are editorial suggestions only. No Instagram login, uploader, approval or publish action is built into this gallery.

## Voice and art

Taggi is the friend who brings you an umbrella and then forgets to open it. Give each drawing one feeling and one physical prop. Start with something specific, such as a shirt on a chair. Let the caption finish the joke or name the person who needs it. Keep hashtags and requests for engagement out of the punchline.

Use paper white, dark ink, uneven ears and a three-dot face. Yellow marks a small win, pink suggests affection and pale blue gives a scene room to breathe. Use Shadows Into Light for short handwritten lines. The source sheets in originals were drawn by ImageGen using Assets/Resources/Taggi.png and the supplied seated and running presets as identity references. Sheet 11 uses the seated preset alone. The renderer produces stills and covers only. Higgsfield MAGI-2 animated each opening frame in a separate four-second generation. Local review edits retain 25 fps, hold the final gesture briefly and wipe back to frame one. The breathing exercise adds the exhale prompt from its cover. Review notes in the gallery flag visible changes in character design and framing. Keep generation records and follow platform disclosure rules.

The existing [tagtag feed](https://www.instagram.com/tagtag__co/) inspired the understated humor and whitespace. [Ketnipz](https://www.instagram.com/ketnipz/) gave us the idea of undercutting a sincere setup with a silly payoff. [The Latest Kate](https://www.instagram.com/thelatestkate/) demonstrates how a simple scene can carry an affirmation. No third-party artwork is included.

## Review

On 17 December the public profile showed 137 followers and 21 posts. The three visible Reels had 349, 396 and 482 lifetime views. Use 396 as a descriptive median only. The device automation checks public results every three days at 10 AM Singapore time. When available, compare saves and shares per reached account, non-follower reach, follows per reach and watch time divided by length. Compare similar ages and formats. Test whether visual gags get more shares than direct affirmations. Avoid drawing conclusions from a single post.

Music ideas come from the [Virlo seven-day sample](https://virlo.ai/data/trending-songs-on-instagram) consulted on 17 December. Verify current trends and account eligibility in Instagram at draft time. Masters contain a silent audio track for Clipper checks. No music licenses or track availability are implied.

## Build

With FFmpeg, Chrome, the dependencies in docs/video and an installed sibling Clipper checkout, run from this folder.

```sh
node render.mjs
../../../../clipper/.venv/bin/python drafts.py
```

Edit scenes in art.js and captions in copy.txt. File numbers identify artwork. The calendar determines ordering. The build checks dimensions, hashes, unique assets, captions, 120 frames per Reel, and Clipper's decoded loop boundary. Those signal checks do not constitute editorial approval. The build generates a portable ZIP and stores local reports and a separate Clipper database under .local. Only instagram_drafts holds content. Never point this script at the production queue. The regular Clipper Instagram publisher creates live posts and is unsuitable for saving drafts.

## Motion masters

The local taggi-magi-originals.zip contains 24 unedited downloads including the approved battery test. Extract them to .local/magi and place the local jobs.json record alongside them to rerun `python3 finish_motion.py` before rebuilding the calendar. The finishing script is offline. It never starts a paid job. The tracked MP4s are sufficient to rebuild the gallery without the originals. Music cue times are suggested accents. Review the flagged clips before choosing a version.
