# Changelog

## 0.3.2 - 2026-12-06

- Two screens plus Settings: removed the Progress screen (old entries stay in
  storage and in backups) and the remaining illustrations.
- Today lists the day's exercises with sets and reps, readable at a glance.
- Workouts: add and remove exercises, and edit the Alternate plan (Edit now
  works on whichever plan is showing). Save sits at the bottom too.
- Fixed: commas couldn't be typed in the alternatives field, so only one
  alternative could ever be entered.
- Fixed: writing an exercise note marked the exercise Done, and un-ticking
  Done/Skip/Replace deleted that exercise's note.
- Fixed: an installed app kept showing old screens (and a broken image)
  after an update; it now checks on resume and reloads once.

## 0.3.1 - 2026-12-06

- Trimmed Today: removed the illustration, the protein calculator, the
  meal-prep box counter and the schedule & eating-plan card. Day notes now
  sit at the bottom of Daily habits.
- Fixed: dismissing the missed-workout banner didn't stick (it came back on
  the next habit tap or app open). Dismissal is now remembered for that
  missed day and anything older; a new miss still shows.

## 0.3.0 - 2026-12-06

- Today is now the only main screen. The seven-tab bar is gone; Workouts,
  Progress and Settings are icons in the header, each with a back-to-Today.
- Removed the Meals, Meal Prep and Grocery screens and their stored data.
  Old backups that include groceries still import (the field is ignored).
- Today's workout card has an "Open exercises" button straight to the session.
- Fixed: "today" didn't roll over at midnight while the app stayed open.
- Fixed: two open tabs overwrote each other; tabs now sync via storage events.
- Fixed: the week strip overflowed phone screens; all seven days now fit.

## 0.2.3 - 2026-04-30

- Added full alternate workout plans for every training day, matching the same
  movement targets and volume intent as each primary plan.
- Added Primary / Alternate tabs in workout detail views so busy-gym or
  comfort-based substitutions can be followed as a full session.
- Expanded per-exercise replacement lists so every primary movement has useful
  substitutions.
- Added workout data normalization so existing saved workouts receive missing
  alternate plans after the update.

## 0.2.2 - 2026-04-30

- Added the reusable `PageVisual` artwork component with stable responsive
  aspect ratios, rounded framing, accessible alt text, and shared page artwork
  metadata.
- Expanded the branded local asset set with Workouts, Grocery, and Settings
  visuals so every main page has consistent offline artwork.
- Replaced one-off page image markup with the shared visual system.

## 0.2.1 - 2026-04-30

- Added a redesigned local SVG favicon/app icon with a night-gym fitness mark.
- Added local image assets for the Today, Meals, Meal Prep, and Progress views.
- Wired the favicon into browser metadata and reused the brand icon in desktop
  and mobile app chrome.

## 0.2.0 - 2026-04-30

- Hardened backup restore validation against malformed JSON, oversized files,
  invalid date keys, unsafe record keys, bad reminder values, and out-of-range
  profile/tracking values.
- Fixed local date handling so progress entries, backup filenames, tracking
  keys, and missed-workout labels do not shift days in negative UTC timezones.
- Fixed the missed-workout "Do it today" flow so it no longer marks the planned
  workout card as complete when the stored workout belongs to another day.
- Resolved the dependency audit finding by overriding `serialize-javascript` to
  the patched `7.0.5` release.
- Tightened TypeScript checks with strict null, unchecked index, unused symbol,
  optional property, and casing validation.
- Improved browser resilience when `localStorage` is unavailable or corrupted.
- Removed the external Google Fonts request for a more private, offline-friendly
  PWA shell.
- Changed the default dev server to bind locally, with `npm run dev:host`
  available for explicit LAN testing.
- Stress-tested the app end to end across desktop and mobile navigation, Today,
  Workouts, Grocery, Progress, Settings, backup/restore, malformed import, and
  reset flows.

## 0.1.0 - 2026-04-30

- Initial installable V-Fit Planner PWA with workouts, daily tracking, meal
  guidance, grocery list, progress logs, settings, local backup/restore, and
  offline support.
