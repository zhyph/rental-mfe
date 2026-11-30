# Rental Desk: a micro-frontend back office

A small back office for a rental shop, split into three independently built and deployed React apps that come together at runtime with Module Federation 2.0. Staff pick an item in the catalog, set the dates in the booking panel, and see saved bookings on a separate reservations page.

Live (GitHub Pages, one folder per app):

| App       | URL                                           | What it is                                                   |
| --------- | --------------------------------------------- | ------------------------------------------------------------ |
| Shell     | https://zhyph.github.io/rental-mfe/           | Host: layout, routing, stub user, loads the remotes          |
| Catalog   | https://zhyph.github.io/rental-mfe/catalog/   | Remote, also runs standalone                                 |
| Bookings  | https://zhyph.github.io/rental-mfe/bookings/  | Remote, also runs standalone                                 |
| Storybook | https://zhyph.github.io/rental-mfe/storybook/ | `@rental/ui` components, light and dark, with the a11y addon |

Open the browser console on the shell to see web vitals (LCP, INP, CLS) as they are measured.

## Architecture

```mermaid
flowchart LR
  subgraph pages["GitHub Pages: one gh-pages branch, one folder per app"]
    shell["shell<br/>/rental-mfe/"]
    catalog["catalog remote<br/>/rental-mfe/catalog/"]
    bookings["bookings remote<br/>/rental-mfe/bookings/"]
  end

  shell -- "loadRemote('catalog/App')<br/>reads mf-manifest.json at runtime" --> catalog
  shell -- "loadRemote('bookings/App')" --> bookings
  catalog -- "emit('item:selected', { id, name })<br/>window CustomEvent" --> bus(("event bus"))
  bus -- "on('item:selected')" --> bookings

  ui["packages/ui<br/>tokens + Button, Input, Card, Table, Modal"] -. "compiled into each app" .-> shell
  ui -.-> catalog
  ui -.-> bookings
  events["packages/events<br/>EventMap type + emit/on"] -. "compiled into each remote" .-> catalog
  events -.-> bookings
```

```
apps/shell       host on :3000; react-router lives only here
apps/catalog     remote on :3001; exposes ./App
apps/bookings    remote on :3002; exposes ./App, stores bookings in localStorage
packages/ui      design tokens and components, CSS Modules, Storybook
packages/events  the typed event contract between remotes
```

How a page comes together:

1. The shell loads and renders its header right away.
2. For each panel it calls `loadRemote('catalog/App')` from the Module Federation runtime. The runtime fetches that remote's `mf-manifest.json`, then its chunks, from the remote's own folder.
3. While a remote loads, the panel shows a skeleton with the same shape as the content. If it fails, only that panel shows "Catalog is unavailable" with a Retry button; the header and the other panel keep working.
4. Clicking Book in the catalog emits `item:selected`. The bookings panel fills in the item and moves focus to the first date field.

## Why micro-frontends here, and what they cost

This is a two-person-sized app, so splitting it is not about scale. It is a working model of the setup larger teams use: separate apps that ship on their own schedule, owned by different teams, composed in the browser.

What it buys:

- **Independent deploys.** Each app has its own workflow with a path filter. A change in `apps/catalog` builds, tests and deploys only the catalog folder; the shell picks it up on the next page load without being rebuilt. Each app publishes only its own folder of `gh-pages` (`scripts/deploy-pages.sh`). Deploys of different apps can run at the same time: when another app pushed first, the script rebases (the folders never overlap) and retries. A shared concurrency group would have been simpler, but GitHub keeps only one pending run per group, so a push touching two apps would silently drop one deploy.
- **Failure isolation.** A remote that is down or slow takes out one panel, not the page. `RemoteBoundary` (an error boundary) catches the failed load and offers Retry.
- **Clear contracts.** Remotes never import each other. They agree on one TypeScript type, `EventMap` in `packages/events`; changing a payload there breaks the build of every app that uses it.

What it costs:

- **Shared-dependency risk.** Each app is built separately, so nothing at build time guarantees they agree on React. A remote built against a different React than the host, or two React copies on one page, breaks hooks at runtime, not at compile time.
- **Bundle duplication.** `@rental/ui` and `@rental/events` are compiled into every app that uses them, so the same component code is downloaded up to three times. The alternative is federating the ui package too, which removes the duplication but couples every app to the ui deploy at runtime.
- **More moving parts.** Three builds, three deploy pipelines, a runtime that can fail on the network, and styling that has to survive three bundles on one page.

### How duplicate React is avoided

`react` and `react-dom` are declared `shared` in all three apps with `singleton: true` and `requiredVersion` set to the exact version from each app's `package.json`. At runtime the federation share scope holds one copy and every app uses it. If a remote ever requires a version the loaded copy does not satisfy, the runtime keeps the singleton and logs a version warning instead of loading a second React (`strictVersion: true` would turn that warning into an error).

### version-first vs loaded-first

Module Federation can resolve shared dependencies two ways:

- `version-first` (the default) loads every remote's entry at startup so it can pick the highest shared version. If any remote is offline, startup itself fails.
- `loaded-first` reuses whatever is already loaded (here, the shell's React) and loads remotes only when they are first used.

The shell uses `loaded-first`: a broken remote should cost one panel when it is rendered, not block the whole app at startup. The trade-off is that the host's versions win, which is fine here because every app pins the same React.

### Why Retry uses `loadRemote`

The obvious code is `React.lazy(() => import('catalog/App'))`. It does not recover: the bundler caches a failed static remote import for the page's lifetime, and `React.lazy` caches a rejected promise forever. So Retry would re-render the same failure. The shell instead calls the runtime's `loadRemote`, which requests the manifest again, and creates the `lazy()` per mount, so Retry gets a genuinely new attempt (see `apps/shell/src/RemoteBoundary.tsx` and its tests).

### Styling across three bundles

- **Tokens load once per page.** `@rental/ui/tokens.css` (colors, type scale, spacing, focus ring, light and dark themes) is imported by the shell's bootstrap, and by each remote only in its standalone bootstrap, never by the exposed `App`. A remote inside the shell reads the shell's tokens instead of injecting its own copy.
- **Class names carry the app name.** Every app compiles the same `@rental/ui` files, and CSS Modules hash by file path, so all three builds produced identical class names. With two versions of the ui package deployed, the last stylesheet loaded would restyle every app's buttons. Each app sets `localIdentName` to `<app>__[local]-[hash]`, so the rules can never collide.

## Design

The look borrows from an equipment hire counter: a black and yellow header (the one loud surface), cool steel-grey neutrals, and safety yellow reserved for the primary action and the active page. Type is Barlow, a grotesque drawn from highway signage, self-hosted through `@fontsource`, with its semi-condensed cut for headings and tabular figures for prices and dates. Light and dark themes follow the OS setting.

Accessibility is part of the components rather than a checklist afterwards: `Input` always renders a real `<label>`, `Table` uses a caption and row headers, `Modal` is the native `<dialog>` with `showModal()` (Escape closes it through `onClose`, focus returns to the opener), every control has a visible focus ring, and motion is off under `prefers-reduced-motion`.

## Quality gates

- **Tests:** Vitest and React Testing Library in every package: the event contract, listener cleanup across remounts, storage that is missing, corrupted or blocked, the error boundary and Retry, the loading state, and the ui components.
- **Accessibility:** the shell workflow runs Lighthouse CI on the built shell before deploying and fails below 0.9 for accessibility. It audits whatever state the page reaches, including "remote unavailable", so that state has to be accessible too. The ui components the remotes are built from are checked by the Storybook a11y addon (axe), in both themes.
- **Production build guard:** building the shell without `PUBLIC_CATALOG_URL` and `PUBLIC_BOOKINGS_URL` fails with a message, instead of silently shipping localhost URLs.

## Run it locally

Requires Node 24 and pnpm 10.

```sh
pnpm install
pnpm dev                              # shell :3000, catalog :3001, bookings :3002
pnpm --filter @rental/ui storybook    # Storybook :6006
pnpm test
pnpm check                            # Biome lint and format
```

Open http://localhost:3000. Stop the catalog dev server and reload to see the remote-unavailable state; start it again and press Retry.

A production build of the shell needs the remote manifest URLs:

```sh
PUBLIC_CATALOG_URL=https://zhyph.github.io/rental-mfe/catalog/mf-manifest.json \
PUBLIC_BOOKINGS_URL=https://zhyph.github.io/rental-mfe/bookings/mf-manifest.json \
pnpm build
```

## What I'd do next in a real company

- **Versioned event contracts.** `item:selected` is one TypeScript type shared at build time. With independent deploys, an old catalog can talk to a new bookings app, so the payload needs a version (`item:selected@2`), a runtime schema check at the boundary, and a rule that consumers accept the previous version until every producer has moved.
- **A remote registry.** Manifest URLs are baked into the shell at build time. A registry (a small JSON service or the federation runtime's `registerRemotes`) would let a remote roll forward or back, or run a canary, without rebuilding the shell.
- **Cross-app end-to-end tests.** Unit tests cover each app alone. A Playwright suite against the composed, deployed page would catch what they cannot: the event crossing two bundles, a shared-dependency mismatch, a remote's chunks loading from the wrong path.
- **Replay for late subscribers.** The event bus is fire-and-forget, so bookings only hears selections while it is mounted. Keeping the last selection in the URL or in a shell-owned store would survive navigation.
- **Real telemetry.** Web vitals and remote load failures go to the console today; they should go to an analytics or error-tracking service, tagged with the remote and its version.

## License

MIT, see [LICENSE](LICENSE).
