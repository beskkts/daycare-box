# Day Care Box

A mobile-first Progressive Web App (PWA) for tracking the items (plates, bowls, bottles, etc.) sent to day care with our kids, so everything comes back home. My wife installs it on her iPhone via Safari's "Add to Home Screen". There is one shared box, not one per child.

## About the owner
- A complete beginner: this is my first coding project.
- Explain what you're doing in plain English as you go, and keep everything simple.
- Build in small steps that can each be tested.

## How the app works
- **Pack tab (morning):** a grid of big emoji item buttons. Tap to add to "Today's box", and tap again to increase the count ("Bottle ×2"). A − button removes one.
- **Collect tab (afternoon):** tick off each item as it comes home. For multiples, each tap marks one more as back ("1 of 2 back"). Items not fully back are clearly highlighted as Missing.
- **New day** button (with an are-you-sure check): clears today's box and moves anything still missing into the "Still at day care" list (counts merge per item). Carried-over items can be ticked off when they come home.
- All data is saved on the phone in localStorage. The app works offline once installed.

## Technical rules
- Plain HTML, CSS and JavaScript only. No frameworks, no npm, no build step.
- All item types live in a **single list** in `app.js` (`ITEMS = [{ id, name, icon }]`). Saved data refers to items by `id` only, so icons can later be swapped for SVGs or photos without restructuring.
- iPhone first:
  - Opens full-screen from the Home Screen (no Safari address bar).
  - Content respects the notch and the home bar (`viewport-fit=cover` + `env(safe-area-inset-*)`).
  - No accidental zooming when tapping quickly (`touch-action: manipulation`, viewport `maximum-scale=1`, text 16px or larger).
  - A proper 180×180 `apple-touch-icon.png` with no transparency.
- Large touch targets (at least 64px tall) and easy one-handed use (main actions in the lower half of the screen).
- Set up git and commit after each working step.

## Files
- `index.html`: page structure and iPhone meta tags
- `style.css`: the look
- `app.js`: the item list, app logic and saving
- `manifest.webmanifest`: makes the app installable
- `sw.js`: service worker for offline use. **Bump `CACHE_VERSION` whenever any app file changes**, or installed phones keep the old version. Add any new file to `APP_FILES`.
- `icons/`: home screen icons

## Saved data shape (localStorage)
`{ box: { bottle: { count: 2, back: 1 } }, stillAtDaycare: { bottle: 1 } }`

## Testing
- Locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000.
- On the iPhone, offline mode requires https, so the app is deployed with GitHub Pages.
