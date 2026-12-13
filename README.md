# Stilla

A quiet, Niagara-style Android launcher.

- **Home:** clock, date, one line of weather, and a short list of favourite apps.
- **Swipe up:** all apps A–Z, with a letter scrubber on the right edge.
- **Swipe left:** a widgets screen for real Android widgets (Edit → smaller / larger / remove). Swipe right or press back to return.
- **Swipe down:** notifications.
- **Long-press an app:** rename it in any language (Malayalam shows in Manjari), add or remove it from home, move it up, hide it, or open app info.
- **Long-press empty space:** settings (theme, icons, 24-hour clock, weather, contacts in search, hidden apps, backup).
- **Search bar:** apps (by your name *or* the original name), contacts, a calculator, and quick actions: Ask Claude, web, Maps, YouTube, Play Store. Enter opens the top result.

## Get the APK
Every push to `main` builds the app and publishes `stilla.apk` under **Releases**:
`https://github.com/ranjithkannankattil/lite-launcher/releases/latest/download/stilla.apk`

Install, then Settings → Apps → Default apps → Home app → **Stilla**.

## Change things
The UI lives in `app/src/main/assets/` (`index.html`, `style.css`, `app.js`). Open `index.html` in a desktop browser to preview with sample apps.

Fonts: Inter (Latin) and Manjari (Malayalam), both SIL Open Font License.
Keep this repo private — `keystore/lite.jks` is the signing key that lets updates install over the previous build.
