# Handover

State of the project and the decisions behind it, so work can continue in a
new session (e.g. Claude Code) without the original conversation.

Design mockups (Czech UI, phone + desktop) live on a Claude Design canvas
called "Fire Unit Availability". The **"Plán v2"** row is the approved
direction; older rows are superseded.

## Product decisions (agreed with the owner)

- **Audience:** about 10 volunteer firefighters, many not technical, some
  with poor eyesight and large system fonts. It must stay usable with big
  text: all sizes are in `rem`, and bars wrap instead of squeezing.
- **Access, no accounts:**
  - The first visitor ever sets the **unit password**.
  - Members join with the **share link** `/?k=<linkKey>` (no password) or
    by typing the password.
  - A device that got in stays in (anonymous Firebase Auth + a
    `sessions/{uid}` doc).
  - On first use a device **picks a member from the list**. Nobody types
    a name to log in; it is stored in `localStorage` under
    `hasici.memberId`.
- **Everyone is an admin.** Any member can add, rename, recolour or
  archive members, change the password and rotate the link (page
  `/jednotka`). There is no separate admin login.
- **Absences are whole days only**, as an inclusive date range with an
  optional note. Part-day absences were explicitly dropped.
- **"Nejsem k dispozici" switch** (page `/ja` for yourself, and in the member
  editor on `/jednotka` for anyone): an absence from today with
  `to = OPEN_END` (`'9999-12-31'`), shown as "od …". Switching it off ends it
  yesterday, or deletes it if it started today (`data.setUnavailable`).
- **Repeating absences** ("every Tuesday", "weekends", "1st Friday") are normal
  absences with a repeat rule, picked with the same `RepeatPicker` as events
  (weekends: Vlastní with So + Ne, shown as "o víkendech"); without an end date
  they last until deleted. Use
  `covers(a, day)` instead of comparing `from`/`to` directly.
- **Exceptions:** freeing one day of a repeating or open-ended absence (member
  segment tap, "Přece jen přijdu", chips on `/ja`) adds it to `except` instead of
  splitting; marking the day away again removes it. Plain dated absences
  are still split.
- **Repeating events:** the new-event form offers radios: Neopakovat, every
  week on that weekday, the same day each month (`quickRepeats`), and Vlastní
  (Apple-Reminders-like editor: every n days / weeks on weekdays / months on
  days or the nth or last weekday / years in months), with an optional end date
  and a preview of the next dates. Months without the chosen day (31st, 5th Thursday) are skipped.
- **One date of a repeat** can be moved or changed on its own (event page:
  "Změnit jen tento termín", or Upravit with "Co změnit: Jen tento termín",
  the default). It is stored as its own event and shows "přesunutý z …".
- **Editing the repeat:** with "Tento i všechny další" (or on a one-off
  event) the edit form shows the same `RepeatPicker`, preset to the current
  rule (`data.updateRepeat`). A changed rule or end ends the old series the day
  before and starts a new one from this date; later dates edited on their own
  are dropped. "Neopakovat" keeps this date as a one-off and drops later ones.
  A one-off can be turned into a repeat. The page follows the event's new id.
- **Events keep a time** (`Sraz`, start time only) plus place and an
  optional note, "so we know when to go where".
- **Place** is free text. While typing, it suggests saved places (the ones
  from `/jednotka`, then ones used before), ignoring case and diacritics.
  New events are pre-filled with the default place picked on `/jednotka`
  ("Nastavit výchozí", one for the whole unit); with none, the field is empty. It is
  our own list, not `<datalist>`, which is missing or awkward on some phones.
- **"Nemůžu přijít" on an event is not a separate concept.** It creates a
  normal one-day absence for that date. "Přece jen přijdu" frees that day
  again: covering absences are deleted, shortened or split
  (`data.markAvailable`).
- **Long-term unavailable** (the switch is on for that day): left out of the
  count, the bar and "Nemůže" on the plan, day panel and event page
  (`DayAvailability.inactive`, `.total`); listed as "Dlouhodobě mimo".
- **History:** Jednotka has a collapsed "Proběhlé akce" list (newest first).
  A past event page says "Přišlo X z Y" / "Nepřišli", hides "Nemůžu přijít",
  and the bar still corrects attendance. It is derived from absences, so
  exceptions on past days are kept (`withException`), and members don't count
  before the day they were added (`Member.since`, from `createdAt`).
- **Member colours:** a fixed 20-colour palette (`lib/colors.ts`), assigned
  on creation as the least-used colour among active members.
  - Archiving a member frees their colour.
  - With more than 20 members, colours are shared.
  - Restoring a member picks a new colour if theirs was taken.
  - The last square in the colour row is an `<input type="color">` for any
    custom colour (stored as uppercase `#RRGGBB`). Custom colours aren't
    checked for contrast with the white text.
  - The picker (`components/ColorPicker.svelte`) is in the member editor on
    `/jednotka` and, for yourself, under "Moje barva" on `/ja` (collapsed row
    below the "Nejsem k dispozici" switch).
- **Archiving:** archived members disappear from the plan and the pickers,
  and their absences are kept. Permanent delete exists only from the archive
  and also deletes their absences.
- **Plan view (`/`):**
  - A vertical timeline, one row per day, with infinite scroll forward and a
    "Zobrazit dřívější dny" button for the past.
  - Jump buttons: Dnes, Příští týden, Za 2 týdny, next 4 months.
  - Filter above the jump buttons: Vše / Víkendy / Akce, one choice at a
    time (two toggles would leave "both" ambiguous). Víkendy includes public
    holidays. Jumps go to the next shown day. With Akce, scrolling loads a
    year ahead, then a "Hledat akce dál" button takes over.
  - Each day shows a segmented bar. Members who can come are coloured with
    their short name, absent members are grey, and the count ("7/10") is coloured
    by ratio. Short name (`colors.shortNames`, `data.labels`): the nickname if
    set, else the first name; when two active members would show the same, the
    start of the surname is added ("Jan N.", "Jan Nov."). It is derived, so a
    name that becomes unique goes back to the first name. Columns are as wide as
    the longest label (in `ch`) and wrap. Avatars next to full names keep initials.
  - **Seznam / Kalendář** switch (phone header, desktop left rail), kept in
    localStorage `hasici.view`. Kalendář (`CalendarView`) is a month grid
    (Mon–Sun columns, one block per month, sticky month + weekday heading) over
    the same `start`/`end` range, infinite scroll and jump buttons as the list.
    Each day is a circle whose SVG ring fills with available/total (full ring =
    everyone; colour like the count); event days have a filled circle: red
    for one event, equal conic slices for more (by time; `colors.EVENT_COLORS`; the
    event names in desktop cells and in the day panel get a dot in their colour),
    today is outlined, past days dimmed; weekends and public holidays have a
    tinted inner circle and red number (the holiday's name on desktop). Desktop cells also show the count and
    up to two event names. The Vše/Víkendy/Akce filter applies to the list only.
    Jumps and the lit jump button use `[data-top]` (a day row in the list, a
    week row in the calendar). Switching keeps the position.
  - **Naplánovat akci** (phone header, desktop left rail) opens the new-event
    form with the date first, empty, and its picker opened (`EventForm pickDate`,
    `NewEventPanel`) in the bottom sheet / right column. After saving, the plan
    jumps to that day and opens it.
    The segments are not tappable here (accidental taps while scrolling);
    tapping a member's segment flips their day only in the day panel and on
    the event page.
  - Czech public holidays are marked.
  - Tapping a day opens the day panel: who can or can't come and why, that
    day's events, a "Tento den nemůžu" toggle, and the new-event form. On
    phones this is a bottom sheet; on desktop (≥1024px) it is the right
    column.
- **Tasks (`/ukoly`)** have a due date, an assignee, a day or activity, and can
  repeat by calendar or after completion; completing one creates the next
  (`nextId`), reopening deletes it again.
- **Rotation on repeating tasks** ("Střídá se víc lidí" in Řešitel): a pool of
  members instead of one assignee, no fixed shifts. `rotation.owed` holds how
  many times each still has to do it this round (missing = 1). Completing asks
  "Kdo to udělal?" (`WhoDidDialog`, `whoDid.ask`), stores `doneBy` and lowers
  that person's count, below zero when standing in for someone. When the counts
  add up to zero everyone gets +1, so whoever did it twice skips the next round
  and whoever didn't is due twice ("2×"). Logic in `lib/todo.ts`
  (`rotationOwed/After/Turns`); archived members are left out and come back due once.
- **Pull-only:** no notifications or e-mails, by design.
- **Auto-update:** the build's version is the git commit (`vite.config.ts`).
  SvelteKit polls `/_app/version.json` every minute and on tab focus; the
  layout reloads the page when it changes (after the user leaves a text
  field). Hosting serves everything `no-cache` except `/_app/immutable/**`.
- **Service worker** (`src/service-worker.ts`): caches the app shell per
  version (`app-<git hash>`) and serves it cache-first, so the app opens
  instantly and offline. A deploy installs a new worker that takes over at once;
  the layout reloads on `controllerchange`. Firebase requests are not touched.
- **Home screen:** `static/manifest.webmanifest` + icons (`icon-192/512`,
  `icon-maskable-512`, `apple-touch-icon`), rendered from the flame logo.
  On iOS a home-screen app has its own storage, so it asks for the password
  once (the share link opens in Safari, not in the installed app).

## Unit notes

`/pozn` lists the unit's notes by last edit. Each ID is 40 random hex characters
and stays stable across edits. `/pozn/<prefix>` accepts 1–40 hex digits if they
identify exactly one current note. Generated links start at six characters and
extend until unique. Short links are resolved against the current collection,
so use the full ID for a permanent reference. A link contains no unit key. The same Firestore
`hasSession()` check protects list, get, create, update and delete. Each
`notes/{id}` stores title, Markdown body and a server timestamp. The reader
always requests the server version. Transactions check the base revision
before editing or deleting. No notes are subscribed to by the planner.

The single offline bundle includes the Svelte controls. The static adapter
builds the reader (markdown-it, with HTML and images disabled) and editor
(Tiptap, with Markdown serialization) separately under `/note-tools/`.
`noteTools.ts` loads each on demand. Dev uses the corresponding TS entries.
An optional local `static/note-theme/index.html` runs in a sandboxed frame.
Keep it out of the application repository. The production Deploy workflow
uses an optional read-only SSH deploy key and `NOTE_THEME_REPOSITORY` to
check out the private theme's main branch before building. Only the two
allowlisted files enter `static/`. See `scripts/setup-note-theme.sh`.
Leave preview and test jobs without the theme. Like other static assets it can be fetched directly from Hosting.

## Code map

```
src/
  app.html, app.css          Theme tokens (Tailwind 4 @theme), large-text handling
  lib/
    firebase.ts              App init, offline cache, emulator switch, ensureUser()
    access.svelte.ts         Gate: session/link/password/setup, member choice, link rotation
    data.svelte.ts           Realtime store (members, absences, events) and all writes
    dates.ts                 'YYYY-MM-DD' helpers, Czech names, ISO weeks, CZ holidays
    repeat.ts                Event repeat rules (daily … yearly, nth weekday), Czech wording
    colors.ts                Palette, nextColor(), initials(), shortNames()
    toast.svelte.ts          Snackbar with optional undo action
    demo.ts                  Dev-only sample data for /?demo
    components/
      AvailabilityBar.svelte Segmented availability bar (auto-wrapping grid)
      CalendarView.svelte    Plan as a month grid with availability rings
      DayPanel.svelte        Day detail + new event form
      NewEventPanel.svelte   "Naplánovat akci": new event with a date picker
      EventForm.svelte       Create/edit event
      RepeatPicker.svelte    "Opakování" radios + custom rule editor (like Apple's "Custom")
      PlaceInput.svelte      Free-text place with a suggestion list of saved places (data.places)
      ColorPicker.svelte     Member colour: palette squares + custom <input type="color">
      MemberPicker.svelte    "Kdo jste?" screen; "Nejsem v seznamu" adds you and continues as you
      PasswordScreen.svelte  First-run setup / unlock
      Brand.svelte, Icon.svelte
  routes/
    +layout.svelte           Gate + navigation (bottom bar on phone, header on desktop) + toasts
    +page.svelte             Plán (timeline)
    akce/[id]/+page.svelte   Event detail, "Nemůžu přijít", edit/delete
    ja/+page.svelte          My absences: add (quick chips), list, delete with undo
    jednotka/+page.svelte    Share link, password, members, archive
firestore.rules              Security rules (see below)
firebase.json               Hosting (SPA fallback 200.html), rules, emulators
scripts/setup.mjs           `npm run setup` / `npm run deploy`: guided deploy to any Firebase project, writes .env
scripts/test-rules.mjs      `make test-rules`: firestore.rules checks on throwaway emulators
scripts/screenshots.cjs     `make screenshots`: retakes docs/screenshots (needs Playwright + Chromium)
scripts/setup-ci.sh         `make setup-ci`: GitHub Actions deploy secret + variables
```

Imports use the SvelteKit 3 subpath alias `#lib/...`. TypeScript modules need a
`.js` suffix (`#lib/dates.js`, `#lib/data.svelte.js`). Svelte components
don't (`#lib/components/Icon.svelte`).

## Data model (Firestore)

| Path | Fields | Notes |
| --- | --- | --- |
| `config/public` | `initialized: true`, `name` | Readable by anyone; tells the app if first-run setup happened. `name` is the unit name shown in the brand (edited on `/jednotka`) |
| `config/access` | `linkKey`, `passwordHash`, `updatedAt`, `revokedAt?` | Readable only with a valid session. `revokedAt` ends every session created before it |
| `config/places` | `list` (string[], ≤ 50), `default?` | Saved event places, edited on `/jednotka`; offered first in the event form. `default` (one of `list`, or '') pre-fills new events |
| `attempts/{uid}` | `key`, `at`, `n` | Guess limit: a device writes the key it is about to try here first, in its own request. Attempt `n+1` must come more than `min(2·n, 300)` s after the last one |
| `sessions/{uid}` | `key`, `createdAt` | Created (or re-created) when `key` equals `linkKey` or `passwordHash` and the device's `attempts` doc holds that key. `createdAt` must be the server time; valid while `createdAt >= config/access.revokedAt` |
| `members/{id}` | `name`, `nickname?` (≤ 30), `color`, `archived`, `createdAt` | `nickname` replaces the first name in the bar |
| `absences/{id}` | `memberId`, `from`, `to` (`YYYY-MM-DD`, inclusive), `note`, `weekdays?` or `repeat?`, `except?`, `createdAt` | Whole days. `weekdays` (0 = Mon … 6 = Sun) makes it repeat every week within the range; any other rule is stored as `repeat` (same shape as on `series`); both are read as `Absence.repeat`. `to = 9999-12-31` = no end; `except` = skipped days |
| `todos/{id}` | `title`, `date`, `eventId`, `dueDate`, `assigneeId`, `completed`, `recurrence?`, `completedOn?`, `nextId?`, `rotation?` (`{members, owed}`), `doneBy?` | See tasks above |
| `events/{id}` | `title`, `date`, `time` (`HH:MM` or ''), `place`, `note`, `series?`, `createdAt` | One-off events. A repeat edited on its own is stored here with id `<seriesId>_<day>` and `series` set |
| `series/{id}` | `title`, `time`, `place`, `note`, `from`, `to` (`9999-12-31` = until cancelled), `except`, `repeat?`, `createdAt` | Repeating event; occurrences are computed in `data.events`/`eventsOn`. Without `repeat`: every week on `from`'s weekday. `repeat` (`lib/repeat.ts`): `{freq: day/week/month/year, every, weekdays?, days?, nth?, kind?, months?}`. `except` = cancelled or individually edited days. "This and later" edits split the series; a plain weekly one moves with a new date, other rules keep their days and only the edited day moves |

- **Password hash:** `passwordHash` is SHA-256 of `"hasici:" + password`,
  computed in the browser. It is effectively a shared secret, like the link key.
- **Session lifetime:** rotating the link or changing the password does not
  revoke existing sessions. "Odhlásit ostatní zařízení" on `/jednotka`
  (`access.logOutOthers`) does: one batch sets `revokedAt` to now, rotates the
  link, optionally changes the password and re-creates the caller's own session.
  Other devices' `config/access` listener gets permission-denied; the layout then
  re-checks with the server (`#recheckSession`) and locks. The old link would let
  them straight back in, hence the rotation.
- **Guess limit:** a failed session write leaves nothing behind, so the attempt
  is a separate write that always succeeds if the device waited long enough
  (`firestore.rules`, `access.#createSession`). The password screen shows
  "Moc pokusů. Zkuste to znovu za N s." It slows one device; App Check stops
  scripts that spread guesses over many anonymous users.
- **App Check** (optional): `VITE_FIREBASE_APPCHECK_KEY` (reCAPTCHA Enterprise
  site key) turns it on in `lib/firebase.ts`. It does nothing until enforced in
  the console (README, „Ochrana před hádáním hesla“). Off with the emulators.
- **Security review:** `docs/security-audit.md` (if merged) lists the remaining
  findings.
- **Data loading:** the whole unit is small, so the app subscribes to whole
  collections. If it grows, add date-range queries for absences and events.
- **Fast start:** Firebase Auth re-validates the user over the network on every
  start, and Firestore can't read its cache before that. So a known device
  (`hasici.sessionUid` in localStorage) skips the wait: it renders from a
  localStorage copy of the data (`hasici.cache.v2`, written after each live
  update) and signs in in the background. Bump the cache key if the cached
  shapes change. Day toggles show at once via `data.pending`.
- **Long polling:** Firestore uses `experimentalForceLongPolling` because
  Safari was slow to open the default streaming connection.

## Open source / other units

MIT licensed. Nothing is tied to one unit: the Firebase project comes from `.env`
(`VITE_FIREBASE_PROJECT_ID`), which `npm run setup` writes after the user picks a
project; `.firebaserc` is not committed. CI uses the repo variables set by
`make setup-ci` and skips itself in copies where they are missing. The Czech
README is the setup guide for non-technical units; its screenshots in
`docs/screenshots/` come from `?demo` (plan, calendar, day, event, me, tasks with a rotation, "Kdo to udělal?") and the emulators
(password, member picker, share link). Retake them with `make screenshots`.
The Jednotka page links to the GitHub repo at the bottom.

## Status

Done: everything described above. `npm run check` and `npm run build` pass, and
UI was checked in `?demo` mode at phone and desktop sizes, at normal and
150% text size.

Not yet done / next steps:

1. ~~Fill `.env`~~ (done).
2. ~~Create Firestore~~ (done); check Anonymous auth is enabled in the console.
3. Deploys run from GitHub Actions: every PR gets a preview channel
   (`.github/workflows/preview.yml`), merges to `main` deploy rules + hosting
   (`deploy.yml`). One-time setup: `make setup-ci`. Previews share the real
   Firestore data. Manual deploy: `make deploy`.
4. ~~Test the security rules~~ (done): `make test-rules` replays the app's writes
   against the emulators. It found that `config/access` could be created on its
   own before setup, which blocked the setup for good; the rule now requires
   `config/public` in the same batch.
5. Ideas raised but not built:
   - QR code for the share link;
   - "Kdo je kdo" member highlight on desktop (legend is static now);
   - code-splitting Firebase (main chunk is ~620 kB).
