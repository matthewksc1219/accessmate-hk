# AccessMate HK 暢行伴 — Accessible Travel Helper v1.4.0

Segment-by-segment wheelchair route checking, bus arrivals, alighting alerts,
MTR barrier-free facilities, Rehabus / Easy-Access Bus booking reminders,
trip checklist and emergency contacts. Works alongside the HK District Service
Station as a separate app. Pure front-end PWA: no account, **no ads ever**,
no tracking, personal data stays on device. First open needs network; basic
features then work offline (live arrivals need network).

> **Important**: an aid only — routes, facilities and departures are not
> guaranteed. Confirm with operators before travelling. Emergency: 999.

## Features

- **Route segment check**: origin/destination (optional location, coordinates
  never stored/uploaded), segment checklist, saved routes; official fallbacks
  Walkin' HK (Lands Dept), HKeMobility mobility-assisted routes, Google Maps
  wheelchair routes (third party, limits labelled), AccessGuide. No pretend
  territory-wide step-free navigation engine.
- **Bus ETA**: KMB/Long Win, Citybus and green minibuses via official open
  data; route/direction/stops, stop-name search, nearby stops, favourites;
  next 3 arrivals with minutes, time, destination and data timestamp,
  60-second auto-refresh. Official data does not mark wheelchair spaces —
  honestly labelled. NLB ETA endpoint returned 404 in testing; routes/stops
  only, no invented times.
- **Alighting alert (WebApp design)**: GPS distance stages (prepare
  300/500/800 m → soon 300 m → alight now 100 m), extra-large text, Cantonese
  voice, vibration, gentle sound; overshoot detection, location-lost warning,
  manual countdown fallback (also for MTR). Screen Wake Lock, return-from-
  background warning, pre-start checklist, Add-to-Home-Screen guide.
  Honest limits: location permission, keep screen on/foreground, GPS drift.
- **MTR facilities**: official open-data snapshot (facility file 2023-06-25,
  fetched/tested 2026-12-19), station search and filters; static data does
  not show maintenance — MTR Care app link and hotline 2881 8888 included.
- **Booking reminders**: Rehabus 2824 6500, Easy-Access Bus 2348 0608,
  Easy-Access Hire Car 8106 6616, Kwoon Chung shuttle 2979 8777 (verified
  2026-12-19); book-by date, local reminders, ICS export. No booking on your
  behalf, no membership data collected.
- **Checklist / emergency**: three-stage checklist, print and read aloud;
  big 999 button, Carer Hotline 182183, one-tap contacts, printable card.
- **Modes & languages**: simple/advanced modes; Traditional Chinese (HK,
  default) / Simplified / English instant switching; text sizes, high
  contrast, reduced motion, Cantonese read-aloud.
- **AI boundary**: up to 5 bring-your-own keys, local Ollama/LM Studio first,
  keys device-only and excluded from backups; never send trip/health/location
  data to cloud AI; everything basic works without a key.
- **Privacy**: no ads ever (not even demo slots); coordinates used instantly,
  never stored/uploaded; encrypted backup export/import (AES-GCM-256, backup password min. 8 characters, never stored; plain export kept), one-tap clear; gentle updates.

## Name candidates

**AccessMate HK 暢行伴** (name decided by Kenny, 2026-12-19; trademark/domain/social not yet checked — check before public promotion). v1.1.0 adds route timeline with Board/Alight buttons, TD full fares, route schematic, nearby-route rows and HKO weather; double wheelchair bay data is absent from official open ETA and is honestly labelled with an APP1933 link.
3. 暢達行 AccessGo HK — check trademark/domain/social before formal adoption.

## Platform & tests

GitHub (Pages) only, not Cloudflare. Native roadmap: `docs/NATIVE_APP_ROADMAP.md`.

```bash
node tests/run-tests.js
python3 tests/browser_test.py
python3 scripts/automate.py
```

## License

MIT License — open source, free for anyone to use. See [LICENSE](LICENSE).
