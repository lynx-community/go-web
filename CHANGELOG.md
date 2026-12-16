# @lynx-js/go-web

## 0.17.0

### Minor Changes

- Give examples for desktop native frameworks such as `lynxtron` 2/3 of the frame's width for the preview, instead of the fixed 280px phone width, so wide desktop screenshots are no longer thumbnails. ([#111](https://github.com/lynx-community/go-web/pull/111))

## 0.16.0

### Minor Changes

- Replace the code and preview switches with compact Microsoft Codicons. ([#107](https://github.com/lynx-community/go-web/pull/107))
  Filled and outline icons show pane visibility, follow the split layout,
  and include localized accessibility labels.

### Patch Changes

- Align the example version tooltip to the right so it expands to the left. ([#109](https://github.com/lynx-community/go-web/pull/109))

## 0.15.0

### Minor Changes

- Display the loaded example's metadata version immediately before the ([#91](https://github.com/lynx-community/go-web/pull/91))
  GitHub button and other footer actions with a compact `v` prefix by default.
  Override the client label and description through `config.i18n`.
  Include the version as text in static output without rendering client
  footer content or styles. Omit missing, blank or non-string versions.
  Preserve the existing client `rightFooter` content and position.

### Patch Changes

- Use subtle code pane scrollbars with transparent tracks. Fade the thumb ([#102](https://github.com/lynx-community/go-web/pull/102))
  in and out on hover or keyboard focus, and keep it visible on devices
  without hover. Respect reduced-motion preferences by disabling the fade.

## 0.14.1

### Patch Changes

- Resolve site-root preview media and native-framework links through the ([#97](https://github.com/lynx-community/go-web/pull/97))
  host's `withBase` adapter, so Rspress deployments retain their site base.
  Apply the same rule to Explorer and custom `poweredBy` links while
  preserving external URLs and schemes.

## 0.14.0

### Minor Changes

- Add a `qrcodeNote` React prop for caller-owned compatibility notes beside the ([#94](https://github.com/lynx-community/go-web/pull/94))
  QR code and host selector, with a theme-aware default callout for strings.
  The note only appears in the QR tab and does not change schemas or
  native-framework behavior.

## 0.13.0

### Minor Changes

- Add `GoConfig.Link` for QR scanning instructions and use the Rspress theme ([#92](https://github.com/lynx-community/go-web/pull/92))
  link in `rspressAdapter`. Keep the default anchor themed in standalone
  consumers and preserve English scan-hint spacing.

- Export `SchemaOptionType` and `SchemaOptionsData` from the package entry ([#92](https://github.com/lynx-community/go-web/pull/92))
  so consumers can type their host schema options. Allow omitting the
  deprecated `type` and `prefix` fields.

### Patch Changes

- Declare `@rspress/core` as an optional peer without adding a version ([#92](https://github.com/lynx-community/go-web/pull/92))
  restriction.

- Preserve host selection and edited schemas across host and entry changes, ([#92](https://github.com/lynx-community/go-web/pull/92))
  including temporary empty options. Apply current defaults to unedited
  hosts and clear edits when a host is removed from nonempty options.

  Derive QR and copied links together without render-phase parent updates.
  Keep incomplete URL edits as drafts and use the last valid schema for
  QR and copy.

## 0.12.0

### Minor Changes

- Support React 19 source consumers while retaining React 18 compatibility. ([#89](https://github.com/lynx-community/go-web/pull/89))
  Use scoped JSX declarations, guard delayed DOM references, and type the
  Rspress adapter's Shiki options from the component's supported contract.

## 0.11.0

### Minor Changes

- Add a `<Go/>` mark to the footer, linking to this repo. ([#85](https://github.com/lynx-community/go-web/pull/85))

  Until now nothing in an embed said what the surrounding widget _is_: the footer's
  GitHub button goes to the example's source, so a reader who wanted the same
  code-plus-live-preview pane on their own site had nowhere to click. The mark sits
  just ahead of the `example › file` breadcrumb, printed in the same ink as the
  lettering around it, and lights up in link blue on hover. Set
  `GoConfig.poweredBy` to `false` to remove it, or to a URL to point it elsewhere.

## 0.10.0

### Minor Changes

- Support complete Web application entries through ([#77](https://github.com/lynx-community/go-web/pull/77))
  `templateFiles[].webHostFile`. Web host entries render in an iframe and take
  precedence over raw `.web.bundle` previews, so examples can own their Web
  runtime, bridge, and `<lynx-view>`.

  Go may publish a Web host at a stable site path root
  (`/<example>/index.html`) so it is directly accessible as a standalone demo.
  The packaged host must be relocatable so its workers, chunks, and wasm resolve
  under that path. Example assets now also resolve against the origin serving
  them, so `exampleBasePath` may point at another origin.

## 0.9.1

### Patch Changes

- Return instead of hanging when `autoGesture` is given no steps. ([#82](https://github.com/lynx-community/go-web/pull/82))

  `steps: []` type-checks, and with `loop: true` the playback loop never reached an `await` — so it spun synchronously and neither a timer nor an event could set the stop flag. An empty sequence now ends the way it reads: by doing nothing.

## 0.9.0

### Minor Changes

- Add `autoGesture` to `<Go>`, and ship the driver behind it as `@lynx-js/go-web/auto-gesture`. ([#80](https://github.com/lynx-community/go-web/pull/80))

  A gesture-driven example cannot demonstrate itself in an embedded preview. The Lynx Product Detail tutorial is a carousel whose whole point is that the drag, the release and the snap all run on the main thread — but it binds `touchstart`/`touchmove`/`touchend`, so a desktop reader's mouse never reaches it and every preview on the page reads as a still image. `autoGesture` performs the gesture with synthesized touches and draws the contact point the way a device simulator does.

  The driver takes a host element and fractional coordinates and knows nothing about Lynx, React, or any framework, so it is exported on its own for sites that render `<lynx-view>` themselves. Coordinates are fractions of the host box, so a set of steps survives a resize; a step may carry `iterations` to repeat itself, so a sequence can walk a carousel to its end and back without knowing anything about carousels.

  Four details in it are worth knowing before reusing it.

  It dispatches a pointer event _and_ a touch event per contact, because real touch input produces both. The touch half is the one that does the work — web-core binds `touchstart`/`touchend`/`touchcancel` and no pointer events at all.

  Safari needs a different code path and does not advertise it. It declares `Touch` and throws `Illegal constructor` when you call it, accepts `new TouchEvent`, still ships the legacy `document.createTouch`, and rejects a plain array where the current spec says `sequence<Touch>` — so each strategy is probed by building one throwaway event rather than inferred from a `typeof`. Before this, the throw rejected the playback loop and took the whole demonstration down with it.

  Playback runs only while the preview is on screen. A tutorial page carries one preview per step, and the driver aims its contacts with `document.elementFromPoint` — viewport-relative, and empty below the fold — so an ungated preview starts a playback that silently hits nothing, and a reader scrolling down arrives to find it already finished and motionless.

  It hands control back on the first `isTrusted` event, a flag only the browser can set, so a reader touching the preview always wins over the demonstration. Stopping mid-drag lifts the contact first, so the example runs its release handler instead of being left believing a finger is still down.

## 0.8.1

### Patch Changes

- Fix the deep-link probe on Windows: the browser's protocol-confirmation dialog blurs the tab whether or not an app is registered for the scheme, so treating `blur` as a hand-off signal made the probe silently commit "installed" — the `downloadUrl` fallback would never appear, even when the app wasn't installed. The probe now relies on `visibilitychange -> hidden` (fires only when another window actually covers the tab) plus the 5s timeout. Follow-up to #74. ([#75](https://github.com/lynx-community/go-web/pull/75))

## 0.8.0

### Minor Changes

- Decouple `<Go>` chrome copy from host/Rspress i18n. ([#71](https://github.com/lynx-community/go-web/pull/71))
  - `go.*` strings are package-owned (`en` / `zh` via `useLang`); override with `config.i18n` only.
  - `rspressAdapter` no longer wires Rspress `useI18n` — site `i18n.json` does not need `go.*` keys.
  - Removed `GoConfig.useI18n` (breaking for custom hooks; use `i18n` + `useLang` instead).

- Add `GoConfig.nativeFrameworks`, per-framework overrides for the built-in native framework registry, so a site can supply the URLs this package can't own: `downloadUrl` (where to get the host app) and `learnMoreUrl` (where to send a viewer whose device can't run the bundle), plus `appName` / `deepLinkScheme`. Both URLs accept a plain string or a `{ cn, en }` pair, mirroring `explorerUrl`. `platform` is deliberately not overridable. ([#74](https://github.com/lynx-community/go-web/pull/74))

  A deep link to an app that isn't installed fails silently. Rather than showing a download prompt next to every deep link — which reads as "this probably won't work" — the click itself is the probe: if the tab is still visible and focused ~5s after the navigation, nothing handled the scheme, and the link is replaced **in place** by `downloadUrl` (`go.deeplink.download.*`, suffixable per framework like the `open` keys). The inference is one-way — only ever "not installed", never "installed" — and a callback arriving more than 8s late is discarded, since that means the tab was suspended rather than that the app is missing. Probing is skipped entirely when no `downloadUrl` is configured. This revives the fallback mechanism designed in #60, which was superseded before it landed.

  The can't-run-here hint (a desktop bundle opened on a phone) links to `learnMoreUrl` when one is supplied, and stays plain text otherwise — no probing there, since nothing can launch on that device anyway.

- Add `webLoadingScreen` (`'overlay' | 'preview'`) so the Web tab can use the Preview image/video as its loading screen while the web bundle loads concurrently, then reveal the live Web view once it paints. When omitted, auto-selects `'preview'` if `defaultTab` is `'web'` and a preview image exists; otherwise `'overlay'`. ([#72](https://github.com/lynx-community/go-web/pull/72))

## 0.7.0

### Minor Changes

- Add frameless viewport mode for authentic mobile `<lynx-view>` immersion. ([#66](https://github.com/lynx-community/go-web/pull/66))
  - New `mode="ultra"` — `<Go>` renders as a frameless full-viewport `<lynx-view>` (dominates the browser viewport including safe-area; not OS desktop fullscreen).
  - From the widget: enter first-level fullscreen, then use the new **open frameless** icon next to shrink to expand `<lynx-view>` edge-to-edge with no Go chrome. Esc returns to first-level fullscreen.

### Patch Changes

- Hold the Web preview loading overlay through Lynx bundle download until the page root paints (`[part="page"]` / `[lynx-tag="page"]`), and show a tiny stage label under the spinner (runtime → downloading → rendering). ([#67](https://github.com/lynx-community/go-web/pull/67))

- Add a Web preview refresh control next to the fullscreen button. It appears only after the initial Lynx bundle has downloaded, and soft-refreshes via `<lynx-view>.reload()` into the rendering overlay stage (not downloading). ([#70](https://github.com/lynx-community/go-web/pull/70))

## 0.6.0

### Minor Changes

- Add "Open in ..." panel for launching the current entry in a native host app (Lynx Explorer / Lynxtron Go / Sparkling / …). ([#61](https://github.com/lynx-community/go-web/pull/61))

  **New props on `<Go>` / `EmbedOptions`**:
  - `deepLinkUrl?: string` — deep-link URL template. Supports `{{{url}}}` (raw entry URL) and `{{{urlEncoded}}}` (encoded). Overrides the framework's default scheme when set.
  - `nativeFramework?: string` — native framework the bundle requires at runtime (e.g. `"lynxtron"`, `"sparkling"`). Unset = universal (runs anywhere, opens in Lynx Explorer). Each known framework has a platform (desktop / mobile) and a default deep-link scheme. Also read from `example-metadata.json`'s new top-level `nativeFramework` field; the prop overrides.

  **New metadata field**:
  - `example-metadata.json` gains an optional top-level `nativeFramework?: string`. Absent = universal; present = the framework's platform drives the "open" surface (see below).

  **UI**: the QR code and deep link are independent, chosen from the framework's platform × the viewer's platform:
  - **universal** — QR + deep link on both desktop and mobile.
  - **desktop framework** (e.g. `lynxtron`) — deep link on desktop; on mobile, a "desktop only" hint (optionally linking to docs) since it can't run on a phone.
  - **mobile framework** (e.g. `sparkling`) — QR on desktop (scan to open on a phone); deep link + QR on mobile.

  The deep link is a single bordered link everywhere it appears. The button label i18n key is `go.deeplink.open.{nativeFramework | 'default'}`; default keys shipped for `default`, `lynxtron`, `sparkling`.

## 0.5.1

### Patch Changes

- Fix intermittent `<lynx-view>` first-load race by passing `url` via JSX attribute (instead of effect-time property assignment). Remove unreliable shadowRoot-based "rendered" detection (no reliable ready event; shadow content can exist even when bundle never loads), set `browserConfig` synchronously in ref for fit mode, and surface Lynx `error` events in the overlay. ([#57](https://github.com/lynx-community/go-web/pull/57))

## 0.5.0

### Minor Changes

- Improve web preview fit behavior and default `webPreviewMode` to `responsive`. ([#54](https://github.com/lynx-community/go-web/pull/54))

## 0.4.0

### Minor Changes

- Add `webPreview` prop to disable the Web preview tab. ([#50](https://github.com/lynx-community/go-web/pull/50))

## 0.3.1

### Patch Changes

- Lower default `fitThresholdScale` from `1.5` to `1.0` and document viewport mode props in README. ([#48](https://github.com/lynx-community/go-web/pull/48))

- Improve WebIframe CSR rendering performance. ([#48](https://github.com/lynx-community/go-web/pull/48))

## 0.3.0

### Minor Changes

- Add `webPreviewMode` to `ExamplePreview` / `Go` to control how the web preview renders `<lynx-view>`: ([#45](https://github.com/lynx-community/go-web/pull/45))
  - `responsive`: current behavior, `<lynx-view>` fills the container
  - `fit`: fixed design canvas (`designWidth`/`designHeight`) scaled into the container via CSS transform
  - `auto`: switches between `fit` and `responsive` based on container size (`fitThresholdScale` / `fitMinScale`)

  Also adds optional `designWidth`, `designHeight`, `fitThresholdScale`, and `fitMinScale` props (and embed options) to configure the viewport behavior.

## 0.2.2

### Patch Changes

- Fix white flash when switching to Web preview tab by keeping `<lynx-view>` mounted and eagerly preloading content. ([#40](https://github.com/lynx-community/go-web/pull/40))

## 0.2.1

### Patch Changes

- Fix `<lynx-view>` unit scaling so `rpx`/`vh`/`vw` match mobile behavior in embedded contexts. ([#38](https://github.com/lynx-community/go-web/pull/38))

## 0.2.0

### Minor Changes

- Remove the `@lynx-js/web-elements` peer dependency and require `@lynx-js/web-core >= 0.20.0`. ([#36](https://github.com/lynx-community/go-web/pull/36))

  If your app pinned `@lynx-js/web-core < 0.20.0`, upgrade it to satisfy the new peer requirement. If you only installed `@lynx-js/web-elements` for `@lynx-js/go-web`, you can remove it.

## 0.1.1

### Patch Changes

- Include CHANGELOG.md in the published package and improve package metadata. ([#34](https://github.com/lynx-community/go-web/pull/34))

## 0.1.0

### Minor Changes

- Initial release. ([#27](https://github.com/lynx-community/go-web/pull/27))
