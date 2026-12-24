# Novena de Aguinaldos

The traditional Colombian Christmas novena in Spanish and English, side by side, for phones, tablets and TVs. Plain HTML, CSS and JavaScript with no build step.

## Run it

    python3 -m http.server 8000

Then open <http://localhost:8000>. YouTube refuses to play from a page opened directly as a file, so use a server. To publish, upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Audio

`js/villancicos.js` lists the audio for the gozos chorus (`CORO`) and each carol. Most play our own guitar recordings. Zagalillos, Mi burrito sabanero and Jingle Bell Rock use YouTube embeds, so they need internet; if a video cannot be embedded, the next one in its list is tried.

To use your own recording, put the MP3 in `audio/` and set `file`, for example `file: "audio/coro.mp3"`. A short local MP3 is the most dependable option for the chorus on an iPhone.

The nylon-guitar recordings (three speeds in three keys, plus one of the gozos chorus) are made by `tools/guitarra.py` with sampled strings (GeneralUser GS). The tunes are traditional or public domain, the accompaniments original. The script also writes the line times in `js/tiempos.js` that highlight the lyrics. To add a carol, add its bars to `SONGS` there and run the script.

Mi burrito sabanero (Hugo Blanco, 1972) and Jingle Bell Rock (1957) are under copyright, so the site links to videos and does not include their lyrics or a recording.

If `CORO.file` is null the chorus plays from YouTube. To trim it, set `start` and `end` in seconds, or use "Ajustar el coro" at the bottom of the Gozos page (saved per device).

Hosts that block YouTube players, such as Claude artifacts, need `<meta name="novena:audio" content="links">` in the `<head>`. The buttons then open YouTube, and any MP3 set with `file` still plays in the page.

## Texts

The Spanish prayers follow the traditional public-domain novena; the meditations were checked against the edition at fisheaters.com, with obvious typos corrected. The English is an original translation, apart from the standard prayers, "Silent Night" and the carols written in English, whose Spanish is a plain translation for reading. Fonts: Alegreya and Alegreya Sans (SIL Open Font License, `fonts/OFL.txt`).

## Publishing changes

Run `python3 tools/version.py` before committing changes to `css/` or `js/`. It stamps the links in `index.html` so phones load the new files together. Keep old audio files for at least a day after renaming them, since open pages may still ask for them.
