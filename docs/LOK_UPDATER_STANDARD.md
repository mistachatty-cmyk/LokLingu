# Lok Updater — mandatory GSix.online / Lok ecosystem standard

**Requirement recorded December 3, 2026.** Every current GSix Arcade entry, every GSix.online application, and every future Lok ecosystem app must implement Lok Updater. This is functional infrastructure, not a cosmetic redesign. It must be reachable inside the app and from the GSix Arcade hub. Classic versions, embedded games and toolkits are not exempt.

## v1 contract
- Stable app identifier is the hub catalog key; each standalone app serves a read-only JSON manifest at `/lok-updater.json`. A hub-hosted overlay uses its own namespaced path, e.g. `/games/demoday/lok-updater.json`.
- In-app `/updates` (or a documented hash/subpath equivalent) is accessible from home/menu and from the app's GSix listing. Use the visible name **Lok Updater**.
- Source: `artifacts/lok-lingu/public/lok-updater.json`. Fields: schemaVersion=1, appId, appName, positive integer revision, buildId, releases. A release has a stable unique ID, real ISO calendar date, candidate/published status, title, plain-text summary and categorized items: feature, content, fix, system, notice. No HTML, scripts, remote executable code, tokens or personal data.
- Increase revision for each change, retain historical release IDs; the build ID identifies the installed code revision. Do not label an unapproved candidate as published. The public hub displays only published entries. Before an approved release, prepare that exact feed and bundle; confirm the deployed manifest afterward and record the actual URL/revision. No deployment or push is authorized merely by the updater.
- Keep bundled notes plus the most recent validated cache. Check without credentials, no redirect, bounded request time and payload; reject malformed/unknown schema or wrong app, don't replace newer history with stale data. Serve JSON with cache revalidation, correct MIME, public read access, and CORS for the hub. Never route the manifest URL to SPA HTML.
- Unread notes and mark read, searchable history and categories, refresh/check status, and an explicit user-controlled reload only if a newer published build exists. Never force reload, interrupt gameplay, mutate saves, or request login just to read updates.
- Mobile/reduced-motion/accessibility: semantic headings, native search/button controls, readable empty/error states, 44px touch target, no keyboard trap, support storage denied/offline. Existing app look and Classic modes remain intact.

## Shared implementation and adoption
- Portable validated core: `artifacts/lok-lingu/src/lib/lok-updater.ts`.
- Hub collector: `artifacts/lok-lingu/src/lib/lok-updater-network.ts` — bounded parallel fetching, origin matching, per-app isolation, candidate exclusion.
- LokLingu React adapter: `src/hooks/use-lok-updater.tsx`, page `src/pages/updates.tsx`, home entry, route; use as working reference for React/Vite.
- Authoring: edit the JSON manifest or use `node scripts/append-lok-update.mjs <release.json>` to append a candidate and bump revision/build ID; run `node scripts/validate-lok-updater.mjs` before build. Keep changes in source control; no public write API, no unattended publish.
- Hub: import real catalog APPS from Gsixhub, map keys to feed paths, collect from browser on the dedicated update page (not on every game render). Show per-app availability, latest published entries, category/search, link into each app's local update page. Do not pass arbitrary URLs to a backend. Use the inventory in `docs/lok-updater/arcade-registry.json` as coverage baseline, not a replacement catalog. Keep future catalog entries automatically in scope.
- Static/legacy app: reuse TS core by bundling, or compile it to JS; load a cached manifest from same origin, add an accessible menu item/modal or dedicated HTML page, persist read IDs per app. An iframe embed should hand off to the app's updater or offer a non-disruptive panel. Overlay apps publish a namespaced feed rather than overwriting hub root feed.
- Do not introduce a mandatory database, per-user tracking, build quota cost, background polling or shared runtime remote script for v1. Each app is independently resilient.

## Rollout and acceptance
1. LokLingu reference implementation, tests, local build. Preserve current learning expansion and existing deployment guards.
2. GSix Hub collector and /updates hub page, nav + Arcade cards. Catalog-driven coverage; check all 19 entries even when feed missing.
3. Integrate each remaining 18 catalog entries, by framework and shared repository rather than superficial copy/paste. Confirm exact repo + active branch, read its deployment policy, implement local notes and route, validate, test game/save regression.
4. Extend to remaining GSix.online apps outside Arcade and all new apps. Add requirement to their agent instructions and PR/build checklists.
5. Per-app verification: correct JSON and MIME; candidate vs published; real build identity; malformed/offline fallback; read persistence and cross-tab; no surprise reload, current save survives; CORS; direct navigation; iPhone 17 Pro and desktop; keyboard and screen reader; hub degraded/offline behavior.
6. Obtain fresh explicit approval for source synchronization and each grouped release. Verify deployed URLs and report actual coverage. Until then registry remains pending. Do not mark apps compliant or live merely because they are listed.

## Coverage
Source is the catalog in Gsixhub default branch (blob a6dbb3d69b6102b0f44f6366c1a1d0831acc6e17). It contains 19 entries, not necessarily all production GSix services. 1 local implementation, 18 integrations pending. Live feeds have not been verified; no deployment performed. The hub repo was accessible for read via GitHub connector, but not checked out in this workspace; direct Git clone requires authentication. No external source changes made.

## Later functional expansions
Versioned release archives beyond 250 entries, opt-in subscribed app digests, feature tour/deep links, in-app support and rollback notices; shared publisher dashboard with authenticated role controls, audit, draft preview, and explicit approval gate. Never enable automatic deployments or claim that a rollout is stable until the gates pass.

### Hub integration handoff
The reusable `ArcadeUpdaterPanel` in `artifacts/lok-lingu/src/components/arcade-updater-panel.tsx` is now exercised by the optional Arcade view in LokLingu's update page. Port the panel and glyphs to Gsixhub (use its native Lok Glyph set), mark its component as a client component, and supply the authoritative `APPS` array from `apps/hub/app/apps.ts`:

```ts
const entries = APPS.map(app => ({
  appId: app.key,
  name: app.name,
  url: app.url,
  feedUrl: app.key === "demoday"
    ? app.url + "/lok-updater.json"
    : new URL("/lok-updater.json", app.url).href,
}));
```

Keep the same-origin pin in the collector and omit credentials. The hub's own release notes need their own app ID independently of Demo Day. The UI must use each app's verified updater link when available; until verified, link to its catalog launch URL. A failed check is not proof that the app has no update. No direct link to a guessed update route.

### Reference verification
- LokLingu automated suite: 38 checks (27 existing regression checks, 11 updater/registry tests).
- Server-render test: candidate history plus all 19 Arcade entries.
- TypeScript and local production build; existing build chunk-size advisory remains. The app's build script validates its manifest first.
- Full interactive browser/iPhone 17 Pro checks and real deployed endpoint checks are outstanding. Local Chromium is missing its executable.

### Verified reference release — December 4
LokLingu production revision 11 is READY on https://lingu.gsix.online. Canonical public update manifest returned revision 11, published; service worker and selected route checks passed. Registry reflects this observed release, not the pending revision 12. The other 18 catalog entries still require independent verification and rollout. A same-revision, same-build transition from candidate to published is accepted; published history cannot regress to a candidate.
