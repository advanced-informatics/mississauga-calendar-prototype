# Collection calendar and waste sorter prototypes

A front-end prototype of a waste collection calendar served inside an iframe, built to test how the calendar behaves when embedded in a municipal web page: frame width at each breakpoint, automatic frame height, and the flows from the mobile design (address search, upcoming collection, month list, reminder sign-up, calendar download).

Test data only: real Mississauga street names with made-up house numbers; invented collection days. No back end; no contact details or addresses are sent or stored. Not a City of Mississauga website.

The two are separate tools: each has its own version and release notes, and the only link between them is the stand-in City side menu (75% layout, 769px and up). They share this repo, the test set-up and the test addresses.

## Files

- `index.html`: a stand-in host page with a full-width / 75% frame switch and a breakpoint readout. The resize script at the bottom is the snippet a host page would embed.
- `releases.html`: the calendar's release notes, read from `CHANGELOG.md` (newest first); linked from the prototype bar and the footer. When releasing, update `CHANGELOG.md` and the version in both links.
- `calendar/`: the calendar itself (`index.html`, `calendar.css`, `calendar.js`, `data.js` with test addresses).
- `calendar/analytics.js`: usage events. They go to a GA4 test property, only from the published prototype (not from disk, and not when another site embeds the calendar), and the calendar shows a note saying so.
- `analytics.html`: an example of what the City could see from those events. Every figure is made up.
- `sorter.html`: the stand-in host page for the waste sorter. Its resize script also brings the right part of the frame into view when a resident opens an item or goes back.
- `sorter/`: the waste sorter (`index.html`, `sorter.css`, `sorter.js`, `data.js` with sample items and recycling centres). Its own `CHANGELOG.md` and `releases.html` are in the same folder; when releasing, update that changelog and the version in both places in `sorter.html`. It uses the calendar's test addresses (`calendar/data.js`).
- `tests/`, `playwright.config.js`, `package.json`: the journey tests (see Tests).

## Running it

Open `index.html` in a browser, from disk or from the GitHub Pages site. To embed the calendar in another page, point an iframe at `calendar/index.html` and add the resize script from `index.html`.

Test addresses (real street names, made-up numbers): type "300 city", "queen", "lakeshore" (two matches) or "mississauga road". No City collection, each with a different reason: "argentia" (business), "confederation" (condo), "airport" (new development).

Waste sorter: open `sorter.html`. Try "pump", "shoe" or "battery" under Item types, and "300 city" under Recycling centres. Sample content only, not advice on where an item goes.

## Tests

Journey tests in `tests/` (Playwright) cover search, the schedule, months and the calendar grid, addresses with no City collection, reminder sign-up, calendar download and print, and the host page's frame. `tests/sorter.spec.js` covers the waste sorter's journeys, keyboard use, its frame, and automated accessibility checks (axe, WCAG A and AA) on every screen. Each runs at phone (375px), tablet (744px) and desktop (1440px) widths, with the clock fixed to 30 October 2026 so dates don't drift.

```
npm install
npx playwright install chromium   # once
npm test
```

They also run on every push (`.github/workflows/tests.yml`). Pages publishes from `main` regardless, so a red run means fix forward. When a release changes a journey, update its test in the same commit.
