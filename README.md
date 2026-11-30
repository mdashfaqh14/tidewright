<h1 align="center">Tidewright</h1>

<p align="center">An illustrated, playable website for a writers' residency in a lighthouse, generated with <a href="https://github.com/mdashfaqh14/site-director">Site Director</a>.<br/>Tidewright is a fictional residency; the brand, copy and art are invented.</p>

<p align="center"><a href="https://mdashfaqh14.github.io/tidewright/"><b>Live site</b></a> · <a href="assets/tidewright-tour.mp4">Tour video (MP4)</a></p>

<p align="center"><a href="https://mdashfaqh14.github.io/tidewright/"><img src="assets/tidewright.gif" alt="Tidewright: a lighthouse at night; a rain cloud and a lamp beam written in tiny glowing Japanese characters" width="100%"></a></p>

## What's inside

- **A rain cloud written in Japanese.** Hundreds of tiny glowing kana and kanji (an original line about the lamp, the tide and the rain) form a compact cumulus, lit from above. It rains its own characters onto the sea; touch it and they pour down in an amber stream, then re-form.
- **A beam written in tiny glowing Japanese characters** turns to follow your cursor (never rising above the cloud), bends like a ribbon, and drops letters that ring like glass bells where you touch it; the cloud hums like a singing bowl. Both use one scale, one tempo grid and one echo, so they always sound in time. Sound is off until you turn it on.
- **Hide UI** (or press H) to see just the illustration, drawn entirely in code.
- **An opening sequence:** the name rises, a spark travels to the lamp, the dark opens from the lighthouse, the beam draws out and the cloud gathers, then the headline arrives.
- **Premium details:** film grain, scroll-filled text, a pinned season gallery and a giant footer wordmark.
- **A roaming octopus** with a quill follows your cursor through every section below the hero, leaving a glowing ink trail.
- Night-sea palette, reduced-motion support (still image, no animation), works on phones.

## Run it

`index.html` is one self-contained file: open it in a browser, or publish with GitHub Pages (Settings → Pages → branch `main`, folder `/`).

```bash
npm install
npm run dev      # edit files in src/
npm run build    # rebuilds index.html at the repo root
```

`src/lib/site-director/` holds the Site Director recipes this site uses (image particles, touchable particles, soundscape, cursor creature, UI toggle). `BRIEF.md` is the creative brief.

MIT licensed. Fonts: Instrument Serif, Instrument Sans, VT323 (SIL Open Font License).
