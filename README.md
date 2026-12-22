# Buddha Launcher

A calm, Malayalam-friendly home screen (launcher) for Android 12 and newer.

> **Support has ended.** The author made Buddha for personal use and shares it as it is. There will be no new features, fixes or help, and you use it at your own risk (see the [licence](LICENSE)). You're welcome to fork it and make it your own.

## Download
Open the **[latest release](https://github.com/ranjithkannankattil/buddha-launcher/releases/latest)** and download **buddha-1.N.apk** (N is the version), then open it on your phone and install. Then go to **Settings → Apps → Default apps → Home app** and choose **Buddha**.

Android may warn that the app comes from outside the Play Store. That's expected for an app installed from a file.

## What it does
- **Home:** the time, weather for your city, the date with the Malayalam calendar (month, year and നക്ഷത്രം), week and day number, world clocks, upcoming holidays (including Kerala's official list), and your favourite apps in one or two columns.
- **Swipe up:** all apps, grouped A–Z in cards, with a letter scrubber that ticks as you move.
- **Swipe right:** widgets: Maps search, an English dictionary, a new Google Keep note, Claude usage, and real Android widgets.
- **Swipe left:** news from Google News for the topics, places and searches you choose, in English, Malayalam or Italian.
- **The three screens loop:** Home → News → Widgets → Home. Every screen follows your finger.
- **Malayalam everywhere:** rename any app in any language, or show every app name in Malayalam script automatically. Search still finds apps by their English names.
- **Make it yours:** 18 themes (including the pure black-and-white പകൽ നിഴൽ and രാത്രി), a background photo with blur, veil and contrast, elegant English and Malayalam fonts (SMC and RIT), text size, and themed icons.
- **Search bar:** apps with typo-tolerant matching, maths, currency and unit conversion (including acres, cents and hectares), alarms and timers, quick settings, and Google, YouTube, Maps and Spotify searches.
- **Your setup is yours:** one tap saves everything to *Downloads/Buddha*, and you can restore it from a file. There's also a full reset.

## Permissions
Buddha asks for **internet** (weather, holidays, news and currency rates) and, if you allow it, your **approximate location** so the weather follows you. It doesn't read your notifications, contacts or app usage. See [PRIVACY.md](PRIVACY.md).

## Build it yourself
The interface is plain HTML, CSS and JavaScript in `app/src/main/assets/`. Open `index.html` in a desktop browser to try it with sample apps. The Android shell is a single Java activity.

To make a signed release, store your own key as base64 in a repository secret named `BUDDHA_KEYSTORE_B64` (key alias `buddha`), with its password in `BUDDHA_KEY_PASSWORD`. Each push to `main` then publishes a release.

## Licence
The code is under the MIT licence (see [LICENSE](LICENSE)). The fonts are under the SIL Open Font License; see `app/src/main/assets/fonts/ml/licenses/`.

Made by Ranjith Kannankattil.
