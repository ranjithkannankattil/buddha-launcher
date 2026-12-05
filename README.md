# Lite Launcher

A small Android home screen: three swipeable pages (lists · world clock + air + battery · date + phone info + calendar + countdowns), a dock and an "open an app or ask claude" bar. No Linux layer — a ~400-line Java shell shows one HTML page from `app/src/main/assets/`.

## Get the APK
Every push to `main` builds the app on GitHub and publishes it under **Releases**.
Direct link to the newest build: `https://github.com/<you>/<repo>/releases/latest/download/lite-launcher.apk`

Install it, then Settings → Apps → Default apps → Home app → **Lite Launcher**.

## Change the look or widgets
Edit `app/src/main/assets/` (`index.html`, `style.css`, `app.js`), commit, and install the new APK from Releases.
You can open `index.html` in a desktop browser to preview — it uses fake phone data there.

## Using it
- Swipe left/right between pages. Back or Home returns to the first page.
- Lists: tap an item to tick it off, ☆ to pin it to *Today*, long-press to edit/move/date it. Long-press a list tab to rename or delete it.
- Search bar: type to filter apps; Enter opens the top app, otherwise asks Claude (tap **claude ⌄** to switch to web search).
- Long-press an app in search to pin it to the dock; long-press a dock icon to unpin or reorder.
- ⚙ → edit the cities (name, time zone, lat, lon) and home weather place, turn on location, and back up / restore your lists.

Weather and air quality come from Open-Meteo (free, no key). Lists are stored on the phone only — use ⚙ → backup to copy them out.

Keep this repo **private**: `keystore/lite.jks` is the signing key that lets new builds install over old ones.
