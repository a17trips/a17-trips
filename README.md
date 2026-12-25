# A17 trips — server version

Same app she approved (same screens, same look), but with a real backend:

- one shared dataset instead of per-phone storage
- a real account per person (her, Ahmed 17, and as many operations people as she wants)
- the permission model enforced on the server, not in the browser
- notifications that reach Ahmed's phone when a trip departs or gets cancelled

## Roles (enforced server-side)

| Role | Sees | Can do |
|---|---|---|
| `owner` (her) | everything, all money, all totals, month view, accounts page | **only** sets and edits the price on a trip, plus exports, imports the old backup and the accounts page. **Cannot add a trip, edit its fields, mark it departed, cancel it or delete it** — all of that is the ops job |
| `ahmed` | trips with prices and totals, accounts page, alerts | nothing (read-only everywhere) |
| `ops` (each operations person) | trips **without any money** and without totals | add a trip, edit a trip's data, mark departed / cancel |
| `driver` (role label «أوبريشن عم أحمد» — the person who assigns drivers) | trips **without any money**, no totals, no alerts | **only** the driver's name and phone number on a trip — nothing else: cannot add, edit anything else, cancel or delete |

Cancelled trips stay visible with the red mark and are excluded from every total.
Nothing deletes a trip — not even her: a wrong entry is cancelled by ops and stays visible. Adding, editing, marking departed and cancelling trips belong to ops only; her account is read + price.
One deliberate exception worth knowing: the «استيراد من النسخة القديمة» import on the accounts page creates trips, and it is hers — it is the one-time migration of the old prototype, not day-to-day entry.
The accounts page is fed from the priced trips and still asks for her local passcode as a second lock.

## Branding

The ALAMID Travel Egypt logo (horizontal, white, transparent PNG) is part of the app:

- **Login screen** — the logo sits above the sign-in card, white on the turquoise gradient.
- **App header** — the logo sits inside a small turquoise plate at the top right (first element in RTL), so the white logo always has its own coloured background and never lands on a light surface.

The file is `public/logo.png` (816x282). Replace that one file to change the logo everywhere; nothing else needs editing.

## Times and legs

- Every trip has **وقت الذهاب** and **وقت العودة**, both typed and shown as 24-hour `HH:MM` (07:30, 15:45). There is no AM/PM anywhere in the app.
- The return time is optional; a one-way trip leaves it empty. Both fields are always on the form.
- Typing `0730` or `7:30` becomes `07:30` on blur; anything that is not a valid 24-hour time is rejected with a short message.
- **عدد الفردات is derived, not typed**: a trip with a return time is **فردتان**, one without is **فردة**, and airport trips (مطار) stay **فردتان** whatever the times. The form shows the computed value read-only; the server recomputes it on every save, so it can never disagree with the times.

## Collections (التحصيلات)

- Each trip can carry a **collection**: the amount, the currency (ج.م / يورو / دولار) and the name of the person who collected it.
- **Ops enters it** in the trip form — and still sees no prices and no totals anywhere.
- She and Ahmed see it on the trip (detail row «التحصيل») and in the accounts page summary.
- The accounts page has a **التحصيلات** card: totals by currency, and totals by collector (per currency, never summed across currencies). Cancelled trips are excluded, as everywhere.
- Amounts print in full with separators and the currency beside them (2,500 ج.م · 120 دولار · 60 يورو).
- The driver-details role («أوبريشن عم أحمد») sees neither the collection nor the price, and a save from that role cannot touch either.

## «من / وإلى» (was: فنادق التجميع)

The old «فنادق التجميع» text field is replaced by a route block on **every trip type** (بحر، مطار، جولة، أوفر داي، تجميعة):

- **من** — one or more pickup hotels. Each one is added through the same hotel search as the rest of the app, so its coordinates (and therefore its zone) come with it. Add as many as the trip needs, remove any with ✕.
- **إلى** — also a list: one or more arrival hotels, added the same way. Each entry is typed by hand, Arabic allowed (`القاهره`, `الاقصر`, `مطار الغردقة`…), and the lookup resolves Arabic place names — unlike the hotel search it is **not limited to the Hurghada area**: it searches all of Egypt (Nominatim in Arabic, then Photon as a fallback). Every suggestion list also carries a first row «إضافة «…»» that adds exactly what was typed (Enter does the same) for a place the map does not know. Picking a suggestion stores its coordinates; typed entries are saved without them.
- So a trip can start at two or three pickup hotels and end at two or three arrival hotels; both lists are add-and-remove and come back filled when the trip is edited.
- The trip's `hotel` field carries the «إلى» name, so lists, alerts and the month view read normally.
- **Zone**: it keeps being computed from a real location. For the normal types the hotel stays the anchor; «إلى» is only the fallback when no hotel is picked. For أوفر داي (where the hotel card is hidden) the zone comes from «إلى» (or the first pickup with coordinates), and **only when that place is within 60 km of Hurghada** — a Cairo or Luxor overday has no zone, exactly as before.
- The trip type row has five types now: **بحر · مطار · جولة · أوفر داي · تجميعة**, in a 3 + 2 layout. تجميعة behaves like the rest: same route block, same zone from the hotels, same alerts.

## Zones

- Zones: **داخلي · مكادي · الجونه · سهل حشيش · سفاجا (خارجي)**. Inside Hurghada is داخلي; Gouna, Makadi, Sahl Hasheesh and Safaga are outside.
- The engine: Gouna ≤ 7 km from its centre, **Sahl Hasheesh ≤ 4.5 km**, Makadi ≤ 6.5 km, Soma Bay ≤ 11 km / Safaga ≤ 12 km (and anything south of 26.90° within 45 km of Safaga), Hurghada ≤ 20 km, and the 20–27 km edge as a mid-confidence boundary.
- Sahl Hasheesh is checked **before** Makadi: its centre is 7.4 km from Makadi's, so the old Makadi radius was swallowing Sahl Hasheesh. Sahl Hasheesh's own centre used to come out as مكادي — that is fixed.
- Hotels she has already decided are fixed regardless of the map: **Titanic Palace** and **Titanic Resort** are داخلي (they sit on the Sahl Hasheesh road). The list is `HOTEL_ZONE_FIXED` in `app.js`; add a line there for any other hotel she has decided by hand.
- **The zone is only filled automatically when the match is unambiguous (high confidence).** On a mid or low match the card shows «مقترح: …» with the reason and the confidence, and the field stays **empty** — saving is not blocked, the trip is stored without a zone, and she can set it from her account. Nobody's untouched guess becomes the billed zone any more.

## Month view

A third tab, **الشهر**, next to الحسابات — visible to her and to Ahmed only, and locked behind the same passcode as the accounts page (it carries prices).

- Top: the month total in full with separators, the number of days that have trips, the trip count and how many still have no price.
- One line per day of the month, newest first, with that day's total and a short count (trips · legs · unpriced · cancelled).
- Tap a day: a sheet with that day's trips — time, hotel, type, zone, vehicle, legs, driver name and number, and the price in full — plus the day total at the bottom. Tapping a trip opens its details, where she can set the price; the day and month totals update straight away.
- «الشهر اللي فات» / «الشهر اللي جاي» move between months.
- Cancelled trips appear in the day's line but are excluded from the day total, the month total and the counts.
- Volume: the month list is aggregates only (`/api/month`), a few kilobytes for a whole month; a day's trips are loaded only when the day is tapped, so the phone never pulls a whole month of trips.

## Run it locally

```bash
npm install
node seed.js          # creates her + Ahmed + one ops account, prints the passwords once
npm start             # http://localhost:8080
```

Add as many operations people (and driver-detail people) as she needs — there is no seat limit; accounts live in the same database:

```bash
node add-user.js ops3@a17.local "محمود" ops
node add-user.js drv1@a17.local "أوبريشن عم أحمد" driver
```

Amounts are always printed in full with thousands separators (e.g. 512,340 ج.م), never abbreviated or rounded.

## Sessions

- A login creates a random session id, stored **in the database** (`sessions` in the stored document) with a 30-day expiry. The cookie carries the id plus an HMAC-SHA256 signature of it, so a tampered cookie is rejected.
- The cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=30 days`, and `Secure` whenever the request arrives over HTTPS (Render) — plain http on localhost still works.
- Because the session lives in the database, a free-instance spin-down or a redeploy no longer signs anyone out: the team stays logged in until the session expires or they log out.
- Logging out deletes the stored session. Expired sessions are pruned on each new login.

## Storage

- no `DATABASE_URL` → everything is kept in `data.json` next to the code (fine locally or on a server with a disk).
- with `DATABASE_URL` → one `jsonb` row in Postgres (`a17_state`), created automatically. This is what the free hosting plan below uses, because free app hosts have no permanent disk.

Volume is small for this design: 2,500 trips a month (70+ on a heavy day) is a few MB. The trips API is queried by date window — default the last 21 days, with «عرض أيام أقدم» to page back — and the accounts API by month, so no screen ever pulls a whole year at once.

## Deploy free (no card, no paid plan)

Recommended pair — both have a genuinely free tier and neither asks for a card:

1. **Neon** (neon.tech) — free Postgres. Create a project, copy the connection string.
2. **Render** (render.com) — free Web Service. Connect the repo, build `npm install`, start `npm start`.
   - Environment variables: `DATABASE_URL` = the Neon string, `SECURE_COOKIE=1`.
   - After the first deploy, run `node seed.js` once from the Render shell to create the accounts.

Free-tier facts worth knowing, honestly:

- Render's free service sleeps after ~15 minutes without traffic; the first open after that takes ~30-50 seconds, then it is fast. Her app is used during the working day, so this is a small annoyance, not a blocker.
- Neon free: 0.5 GB storage, plenty here.
- No credit card on either. Nothing expires, but both free tiers can throttle or pause under heavy use; for this volume it will not matter.
- The URL will look like `https://a17-trips.onrender.com`. She can add it to her phone's home screen (Safari/Chrome → Add to Home Screen) and it opens full screen like an app.

All hosting accounts are opened **in the company's name, ALAMID Travel Egypt** — the Neon project and the Render account should be created with a company email (e.g. `ops@alamid...`), not a personal one, so the app, the database and the billing relationship belong to the company.

`render.yaml` is included so the Render service can be created from the blueprint instead of clicking through the form.

## Driver phone from the phone's contacts

Next to «رقم السواق» there is a small contacts button, and the first tap on an empty phone field opens the same picker. She picks a contact and the number fills in; the name fills «اسم السواق» too when the contact has one and that field is still empty.

- Uses the browser's Contact Picker API (`navigator.contacts.select`), so it exists **only on Android Chrome** (and only over HTTPS or on localhost). On iPhone and on desktop the button stays hidden and the field is a plain typed input — no error, nothing dead.
- Contacts permission is asked only on that tap, never when the page loads.
- If she closes the picker or refuses, nothing happens and she types the number as before.
- The API hands back arrays (`{ tel: ['+20…'], name: ['…'] }`) and `tel` can hold several numbers, so the app takes the first real value of each; a bare string is accepted too.
- If the contact she picked carries no phone number, the app says so («جهة الاتصال دي مفيهاش رقم متسجل») instead of doing nothing, and keeps the raw payload in `localStorage.a17_last_pick` for diagnosis.
- A picker that never settles cannot leave the button dead: a 90-second watchdog releases it.
- Egyptian numbers saved in international form are converted to the local form on the way in (`+20 100 123 4567` → `01001234567`); anything else is kept as-is with spaces and dashes removed.

## Installing it on the phone (PWA)

The app is a real installable web app, not a browser shortcut:

- `public/manifest.webmanifest` — name **ALAMID Trip**, short name **ALAMID** (the home-screen label), `standalone` display, portrait, Arabic/RTL, theme colour `#0f766e`.
- Icons: the ALAMID logo (white, from `logo.png`) centred on the brand turquoise gradient — `icon-192.png`, `icon-512.png` (both `any`) and `icon-maskable-512.png` (`maskable`, logo kept inside the safe circle so Android's round/squircle masks never clip it). Plus `apple-touch-icon.png` (180) for the iPhone home screen and `favicon-32.png` for the browser tab.
- `sw.js` now has a network pass-through fetch handler (nothing is cached — trips and prices must always be live). A fetch handler is also part of what makes Chrome install the app properly.
- The manifest is linked in `<head>`, with `theme-color`, `apple-mobile-web-app-title` (ALAMID) and `mobile-web-app-capable`.

How she installs it: open the URL in Chrome on Android → menu → **Install app** (or the install banner). Chrome then installs a real app (WebAPK) and the little Chrome badge disappears from the icon. **If she added it earlier as a shortcut, the old shortcut has to be removed and the app installed again after this version is deployed** — a shortcut created before the manifest existed keeps the badge.

On iPhone: Safari → Share → Add to Home Screen. iOS uses `apple-touch-icon.png` and the label ALAMID; there is no Chrome badge there, but iOS has no install prompt either.

## Notifications

- Web Push (VAPID). Keys are generated on first boot and stored in the database.
- Each phone opts in once with the «شغّل الإشعارات على الموبايل ده» button (inside the alerts sheet). iOS requires the site to be added to the home screen first, iOS 16.4+.
- Ahmed gets an alert when a trip is marked as departed and when a trip is cancelled, with hotel, time, vehicle, legs, trip type, zone and the driver's number.
- Nothing is simulated: if the phone has not opted in, no notification appears; the in-app bell still shows the alert.

### Sound while the app is open

- When the app is open, a new alert (departure or cancellation) rings a short two-tone sound and vibrates the phone once. The app checks for new alerts every 45 seconds while it is visible, and immediately when a push arrives.
- Browsers do not allow sound before the page has been touched, so the sound unlocks on the first tap anywhere in the app. If she opens the app and never touches it, the alert still appears in the bell but stays silent.
- Old alerts do not ring again after a reload; only genuinely new ones do.
- Vibration is Android-only (iPhones have no web vibration). With the app closed, the notification uses the phone's own notification sound — a web app cannot set a custom one there.

## Moving her existing trips over

The prototype kept trips on her phone. To bring them across:

1. Open the old file (`a17-trips-app.html`), go to **الحسابات**, and tap **نسخة احتياطية (JSON)** — it downloads `A17-trips-backup-YYYY-MM-DD.json`.
2. In the new app (as her), open **الحسابات → استيراد من النسخة القديمة** and pick that file.
3. It adds every trip that is not already there (duplicates are matched on date + time + hotel + driver) and reports how many were added and skipped.

## Files

```
server.js          HTTP server, API, roles, push
db.js              storage: data.json or Postgres jsonb
seed.js            creates the first accounts, prints passwords once
add-user.js        adds one person (unlimited)
rename-user.js     changes a person's display name
public/index.html  the app (same markup and CSS as the approved prototype)
public/app.js      the app logic, talking to the API
public/sw.js       service worker, push only
public/logo.png    ALAMID Travel Egypt logo (white, transparent)
render.yaml        Render blueprint for the free deploy
```

## What is deliberately not here yet

- The accounts page still holds only the priced-trip ledger (her own lines: تحصيل، مصاريف، خزنة) — she has not defined them.
- No password reset by email (no mail server on the free tier). Her fix today: `node add-user.js` with the same email fails, so use a new email, or reset the row by hand.
- No audit of sign-ins.

## Backups (set up Dec 25)

The whole dataset is one jsonb row, so a backup is a copy of that document.

- **Automatic**: `.github/workflows/backup.yml` runs three times a day at 02:15, 13:05 and 19:05 Cairo time, and also on every push to `main` (that is the snapshot before a deploy). It needs two repository secrets: `A17_DATABASE_URL` and `A17_BACKUP_PASSPHRASE`.
- **Where the copies live**: GitHub Actions artifacts on this repo, encrypted with AES-256 (PBKDF2, 200k iterations) before upload, kept 30 days (about 90 scheduled copies plus one per deploy). Artifacts are readable by anyone who can read this repository, which is why they are encrypted; the passphrase is in the owner's vault.
- **Before a deploy that changes the stored shape**: Actions -> A17 snapshot -> Run workflow, wait for the green run, then deploy.
- **Manual snapshot / restore**:
  ```
  DATABASE_URL=... node backup.js dump my-snapshot.json
  DATABASE_URL=... node backup.js restore my-snapshot.json --yes
  ```
  `restore` re-reads the row and prints `verified identical=true` only when the document matches the snapshot exactly.
- **Decrypting an artifact**:
  ```
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in snapshot.json.enc -out snapshot.json -pass file:passphrase.txt
  ```
- **Her own copy**: الحسابات -> «نسخة احتياطية (ملف على الموبايل)» downloads the document as JSON (everything except sign-in sessions).
