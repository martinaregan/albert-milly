# Albert & Milly

A home-screen app for keeping two cats healthy and getting along: food, weight, play, poo and pee, breathing, fights and calm moments, vet notes, stock, costs and bookings.

It was built for two real cats: Albert (ginger and white, on a vet-supervised weight-loss plan, with a cough being looked into) and Milly (black and white, picky eater, also losing weight). It was also built for one big ongoing question: why does Albert bully Milly, and is it getting better?

**[Open the app](https://martinaregan.github.io/albert-milly/)** · **[How to use it](https://martinaregan.github.io/albert-milly/guide/)** · **[Try the demo](https://martinaregan.github.io/albert-milly/?demo)** (made-up data, nothing saved) · **[About](https://martinaregan.github.io/albert-milly/about/)**

<p>
<img src="docs/screens/today-light.png" width="200" alt="Food & play tab">
<img src="docs/screens/weight-light.png" width="200" alt="Weight tab">
<img src="docs/screens/health-light.png" width="200" alt="Health tab">
<img src="docs/screens/fights-light.png" width="200" alt="Friendship tab">
</p>
<p>
<img src="docs/screens/calendar-light.png" width="200" alt="Calendar tab">
<img src="docs/screens/money-light.png" width="200" alt="Money tab">
<img src="docs/screens/today-dark.png" width="200" alt="Food & play in dark mode">
<img src="docs/log-breakfast.gif" width="200" alt="Logging breakfast for both cats in one tap">
</p>

**Videos:** [how to use it in a minute](https://martinaregan.github.io/albert-milly/docs/how-to-use.mp4) · [the full three-minute tour](https://martinaregan.github.io/albert-milly/docs/full-tour.mp4)

Your data stays on your phone and in your own private GitHub repository. More under [Privacy](#privacy).

---

## Contents

1. [Install on iPhone](#install-on-iphone)
2. [Connect it to your data](#connect-it-to-your-data)
3. [Everyday use](#everyday-use)
4. [The tabs](#the-tabs)
5. [Extras](#extras)
6. [How the weight plan works](#how-the-weight-plan-works)
7. [How data and sync work](#how-data-and-sync-work)
8. [Privacy](#privacy)
9. [Updates](#updates)
10. [Files in this repo](#files-in-this-repo)
11. [For developers](#for-developers)
12. [Licence](#licence)

---

## Install on iPhone

1. Open the link above in **Safari**.
2. Tap **Share › Add to Home Screen**.
3. Open it from the home screen (not from Safari) so it runs full screen.

The home screen icon is saved when you add the app and never refreshes by itself. If the icon changes, remove the app from the home screen and add it again. Your data is safe because it all lives online.

## Connect it to your data

You need a free GitHub account and one **private** repository to hold your data (for example `albert-milly-data`). It can start empty: the app creates `data.json` the first time it connects.

The first time you open the app it asks for:

- **An access key**: a GitHub fine-grained personal access token with access to **only** your data repository, permission **Contents: Read and write**. The setup screen walks you through making one.
- **Your name**: shown next to everything you log, so you can see who fed whom.
- **Your data repository** (`owner/name`). It's filled in for you when the app is on your own `github.io` address.

Each phone connects once. To add someone else's phone, open **Settings › This phone › Show setup code** and scan the QR code with their camera. The access key, repository and app open on their phone, and they only type their name. The code contains your access key, so only show it to people you'd trust with the data.

**First-run setup**: a new data repository opens a short setup for both cats: names, look, birthday, current and target weight, their dry and wet food, and a suggested daily dry amount (from the same vet formula as the weight plan). Everything stays editable in Settings.

Just want a look? Tap **Try the demo** on the setup screen, or open [`?demo`](https://martinaregan.github.io/albert-milly/?demo). It loads made-up cats (with dates moved to today) and never saves anything.

## Everyday use

- **Headline card** at the top of Today: breakfast, dinner, weigh-in and the one thing that needs doing (an order, an overdue to-do, a cat hotel drop-off). From 21:00 it adds the bedtime routine. When everything is done, a sleepy cat shows up.
- **One-tap meals**: the headline card shows "Log both" or "Log Milly" when a meal is missing. It logs the usual amount from each cat's plan and marks it as eaten. A meal that is already logged can't be logged twice. **Change** next to it opens both cats' amounts, filled in with the usual, so you can adjust the grams and still log both in one go.
- **Quick log**: the round **+** button (Today, Health, Friendship) opens big buttons for breakfast, dinner, poo, pee, play, fight and calm moment. It guesses the meal from the time of day.
- **Undo**: most one-tap actions show "Logged · Undo" for 7 seconds.
- **Swipe left** on a meal, a poo/pee entry or a note to delete it (with undo).
- **Poo and pee** forms open already filled in with what is usual for that cat lately, so saving is one tap.

## The tabs

| Tab | What's there |
|---|---|
| **Food & play** (Today) | Headline card, weekly check-in after a weigh-in, Sunday summary, week strip (dots for breakfast, dinner, play per day), who did what today, feeding plan, today's totals (dry, wet, kcal, treats), daily checklist (supplements), play with a timer, notes and photos. Past days with nothing logged offer "Add breakfast / Add dinner". |
| **Weight** | Next weigh-in countdown, weigh-in for both, each cat's progress, chart with current pace and the 1% a week plan, "Down X g" when a weigh-in drops, both cats on one chart (% change), history, feeding suggestion. |
| **Health** | **Issues** at the top: one timeline per problem (e.g. Milly's colitis), every update, poo, pee, vet visit and day note in date and time order, with Add an update, Better now (moves it to Past issues) and Copy. Then per cat, three tabs. **Today**: poo and pee, sleeping breathing counter. **Trends**: 30-day symptoms and poo, symptom history, poo vs food. **Vet**: questions for the vet, vet notes and files. Below: things to keep an eye on, worming and flea dates. Vet summary button at the top. |
| **Calendar** | Month view with icons for fights, weigh-ins, vet, symptoms and more, cat hotel stays, to-dos, a monthly recap and a 7-day summary. |
| **Friendship** | This week vs last week, days since the last fight and the longest calm stretch, equal buttons for logging a fight or a calm moment, what stands out, fights per day, the full log, patterns, what seems to help, the bedtime routine comparison, and the background of what's been tried. |
| **Food list** | Need to buy list, and per cat: how much food is at home and about when it runs out, what the vet recommends (with a link to buy it and a Get soon button that puts it on Need to buy), likes and doesn't like. |
| **Money** | Month total after insurance, each cost shown after its insurance payout (with the bill and what came back underneath), coming up in the next 30 days, where the money went, claims waiting on insurance, monthly repeating costs (like the insurance premium) and totals by day, week, month and year. |
| **Info** | Vet, insurance, cat hotel, bookings (with a countdown), profiles. |
| **Settings** | Grouped into **Cats** (photos, plans, foods, checklist, play types), **This phone** (app icon badge, sharing, shortcuts & widget) and **Data & sync** (backup, connection, version). |

## Extras

- **Search** (magnifying glass, top right): symptoms, day notes, meals, poo and pee, fights, calm moments, vet notes, profiles, to-dos and costs.
- **Vet summary** (Health tab): weight, food per day, symptoms, health notes, poo and pee, breathing counts, worming and flea, vet history and open questions. Share as text or print to PDF.
- **Breathing counter**: tap once per breath while the cat sleeps, for 30 seconds. Over 30 a minute is flagged; over 40 says to call the vet.
- **Poo vs food**: how often a poo within a day of each food was soft, against the overall rate.
- **Bedtime routine**: tick "play + snack before bed" each night; after a few nights the Friendship tab compares fights with and without it.
- **Your cats, your colours** (Settings › each cat's look): rename the cats, pick a coat (one colour, colour & white, tuxedo, tabby, tortoiseshell, calico, colourpoint, van) or a breed, or tap their fur on a photo. The little face, the cat's colour and the app colours all follow. "Original" keeps the hand-drawn Albert and Milly.
- **Cat photos**: Settings › Cats › add a photo to replace the drawn face everywhere.
- **Care sheet** (Info › Bookings › Care sheet): one page for a cat hotel or sitter with each cat's food plan, supplements, health, personality, vet and insurance details, plus your own "Important" notes. Print it, save it as a PDF or share it as text. It's built from the live data, so it's never out of date.
- **Holiday mode**: while the cats are at a booked cat hotel, Today shows "At Betty's, home Tue 29 Dec" instead of meals to log, the app icon badge and the week strip stop counting missed meals, and the weekly summary counts only days at home. Breakfast on drop-off day and dinner on pick-up day still count.
- **Birthdays**: Settings › each cat's plan › Birthday. Shows their age on Info, a 🎂 on the calendar, "turns 3" in Coming up, and a birthday headline on the day. Tick "Only roughly known" for a guessed date: you get the age without a birthday.
- **This phone** (Settings): Light, Dark or Automatic, and weights in kg or lb. **Tabs**: switch off the ones you don't need; nothing is deleted.
- **Help** (Settings): the intro again, "When to call a vet" (also the 🚨 Urgent? button on Health) and Report a problem (opens a GitHub issue).
- **What's new** shows once after an update; a new phone gets a short intro instead.
- **Fight-time heads-up**: once a pattern shows (3+ of the recent fights with a time in the same 3 hours), Today warns you 90 minutes before, with a nudge to play first.
- **Calendar file** (Settings › Help › Add dates to my calendar): worming and flea due dates, Saturday weigh-ins, birthdays and bookings, with reminders, for the phone's Calendar app.
- **Languages** (Settings › This phone): English and Dutch. Text is translated as each screen is drawn, from `lang/<code>.json` (exact phrases plus patterns for phrases with numbers or names). Anything not yet translated stays in English.
- **No signal?** Everything you log is saved on the phone straight away and uploads when you're back online, even if the app was closed in between.
- **App icon badge**: Settings › This phone › turn on, or off again (per phone). The icon shows how many must-dos are open (breakfast after 7:00, dinner after 20:00, Saturday weigh-in).
- **Shortcuts & widget**: links that start a log straight from the home screen or lock screen. `…/albert-milly/?log=breakfast` and `?log=dinner` log the usual meal for both cats; `?log=poo`, `pee`, `play`, `fight`, `calm`, `weigh`, `note` and `quick` open that form (add `&cat=milly` to pick the cat for poo and pee). Settings › This phone has a Copy link button for each. On iPhone, put each link in an Open URLs shortcut, keep them in one folder and add the Shortcuts widget. Shortcuts open links in Safari, so connect the app once in Safari first. On Android, hold the app icon.
- **Backup**: Settings › Data & sync › download everything as one file (photos stay online).
- **Light and dark mode** follow the phone unless you pick one in Settings. Animations switch off when the iPhone's Reduce Motion is on.

## How the weight plan works

- **Daily calories** come from the standard vet formula: resting energy at the target weight, 70 × target kg<sup>0.75</sup>, with a weight-loss range of 0.8 to 1.0 times that. A cat with a vet-set range (like Albert) uses the vet's numbers instead.
- **Safe loss** is about 1% of body weight a week, never more than 1.5%. Faster risks fatty liver.
- **Weekly check-in** (after each Saturday weigh-in) compares weigh-ins at least 5 days apart, only counting weeks since the food last changed:
  - more than 1.5% a week: go up about 10% and ring the vet
  - 0.5 to 1.5% a week: on track, keep everything the same
  - slower, one week: normal scale noise, keep the same
  - slower, two weeks running: drop dry food by about 10%, never below the bottom of the safe range. For cats on a vet-set plan it says to ask the vet instead.
- "Change to X g" updates the cat's allowance, feeding plan text and vet history in one tap.

This is a tracking tool, not veterinary advice. Run food changes past the vet, especially with prescription diets.

## How data and sync work

- Everything is stored in **`data.json`** in a separate **private** repository, `albert-milly-data`. Photos go in its `photos/` folder.
- The app reads and writes that file through the GitHub API with the access key. Nothing goes anywhere else.
- Photos are saved twice: the full photo and a small preview (`-t.jpg`). Lists show the preview; tapping opens the full one.
- Every phone keeps a copy, so the app opens instantly and works offline. Changes are saved locally straight away and uploaded about a second later.
- Every 20 seconds (and whenever the app comes back to the front) it pulls the latest version. If two phones changed things at the same time, the changes are **merged**, not overwritten.
- The screen never redraws while you're touching or scrolling; new data waits until you stop.
- `data.json` is plain JSON, so it can also be edited outside the app. The app merges those edits in the same way.

## Privacy

- Everything you log is saved in `data.json` in **your own private GitHub repository**, and a copy is kept on each connected phone so the app works offline.
- The app talks to two places only: this website (for the app itself) and `api.github.com` (to read and save your data, using your access key).
- The app has no server of its own and collects nothing: no analytics, ads or cookies. I made it, and I can't see your data either.
- Your access key is stored only on your phone. A setup link puts it after `#`, the part of a web address that browsers never send to a server, and the app wipes it from the address as soon as it opens.
- To remove everything: Settings › Data & sync › Disconnect this phone, then delete the access key on GitHub and the data repository if you want.

## Updates

- The version number is at the bottom of **Settings › Data & sync**.
- After an update, GitHub can take up to about 10 minutes to serve it. Then close the app fully and open it again.
- The app always tries to load the newest version first and falls back to the saved copy when offline.

## Files in this repo

| File | What it is |
|---|---|
| `src/index.html` | Page shell (the HTML), with markers where the CSS and JavaScript go |
| `src/css/app.css` | All styles in one file, in three sections (base, look and feel, newer features). Dark mode is in `@media (prefers-color-scheme: dark)` blocks |
| `src/js/` | The code, by area (setup, sync, weight maths, each tab, icons, start-up), joined in name order. Each file starts with a one-line note saying what's in it |
| `src/js/19-actions-*.js` | What every button does, grouped by area (today, health, weight, money…). Each is `ACT["name"]`, run when a `data-a="name"` button is tapped |
| `tests/smoke.py` | Automated checks: every tab in light and dark mode, logging and undo, quick log, search, vet summary, swipe to delete, and the minified build |
| `tests/sample-data.json` | Made-up cats and logs used by the tests (never the real data) |
| `demo.json` | The same made-up data for `?demo`. `demoAnchor` is the date its dates are moved from |
| `starter.json` | Empty starting data, used when a new data repository has no `data.json` yet |
| `about/` | The landing page (screenshots, features, privacy) |
| `docs/` | Screenshots and the GIF used here and on the landing page |
| `vendor/qrcode.min.js` | QR code maker (MIT licence), only loaded when you open the setup code |
| `.github/workflows/test.yml` | Runs the build check and the tests on GitHub after every push |
| `CHANGELOG.md` | What changed in each version |
| `lang/` | Translations (`nl.json` = Dutch). Each is loaded only when chosen |
| `package.json` | Shortcuts: `npm run build`, `npm run dev`, `npm test` |
| `index.html` | The published app, built and minified from `src/` by `tools/build.js`. Don't edit by hand |
| `tools/build.js` | Build script: `npm i terser csso`, then `node tools/build.js` (add `--dev` for an unminified `dev.html` to test with) |
| `sw.js` | Service worker: keeps a copy of the app for offline use |
| `manifest.webmanifest` | Name, colours and icons for "Add to Home Screen" |
| `icon-*-v5.png`, `apple-touch-icon-v5.png` | App icons. The version number is in the name so phones fetch new ones |
| `nunito-v1.woff2` | The app's font, stored here so it loads instantly and offline |

## For developers

- **No framework.** Plain JavaScript in one `<script>` block, wrapped in a function so nothing leaks into the page. Edit the files in `src/`, then run `node tools/build.js` to produce the minified `index.html` that GitHub Pages serves. The JavaScript files are joined in order inside one function, so they share variables; function declarations can live in any file, but statements that run at start-up (in `20-start.js`) must stay last.
- **State**: one object `S` (the contents of `data.json`) plus `ui` for screen state (tab, selected cat, open sections, open sheet).
- **Rendering**: each view is a function that returns an HTML string (`vToday`, `vWeight`, `vHealth`, `vCal`, `vTogether`, `vStock`, `vMoney`, `vInfo`, `vSettings`). `render()` builds the page, swaps emoji for line icons, then updates only the parts of the screen that changed (a small DOM diff, `morphKids`), so taps are quick and the scroll position stays put. Switching tabs does a full rebuild. Collapsed sections marked `data-lazy` are only built when opened.
- **Actions**: buttons carry `data-a="action"` and `data-v="value"`; the click handler in `19-clicks.js` looks up `ACT[action]` and runs it. To add a button, add `ACT["myaction"] = function (e, t, a, v, c) {…}` to the right `19-actions-*.js` file. `change()` saves locally, redraws and schedules the upload.
- **Sync**: `pull()` / `push()` talk to the GitHub contents API; `merge3(base, mine, theirs)` merges concurrent edits by item id.
- **Offline**: `sw.js` caches the app shell. Bump the `SHELL` name in `sw.js` and `APPV` in `index.html` with every release.
- **Icons and font**: when they change, give the files a new name and update the references, because iOS caches them by file name.
- **Formatting**: the source is formatted with Prettier (`npx prettier --write src/js src/css --print-width 110`).
- **Testing**: `npm test` builds `dev.html` and runs `tests/smoke.py`, which loads the app in a headless browser with the sample data, blocks `api.github.com`, and checks every tab, the main actions, that partial screen updates match a full rebuild, and that the minified build runs. Needs `pip install playwright` and `playwright install chromium`. Run it before every release. The same checks run on GitHub after every push (see the Actions tab), and they also fail if `index.html` wasn't rebuilt after a change to `src/`.

## Licence

Copyright © 2026 Martina Regan. All rights reserved: you're welcome to read the code and use the hosted app for your own cats, but please don't copy or redistribute the code or artwork. See [LICENSE](LICENSE). The QR code library and the Nunito font keep their own open licences.
