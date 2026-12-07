# Architecture

This guide maps the current implementation of `@lynx-js/go-web`.
Update it when moving a responsibility or changing a rendering contract.
The remaining cleanup is tracked in [#105].

## Public entry points

The package publishes TypeScript, TSX and SCSS source. Consumers compile
the source with their own bundler and React 18 or 19 dependencies.
`package.json` defines five public entry points:

| Import suffix       | Owning implementation                | Environment and contract                                                                                                                                        |
| ------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root                | `src/index.ts`, `src/Go.tsx`         | React components, configuration, public types and helpers. `Go` is an alias of `ExamplePreview`; `GoProps` aliases `ExamplePreviewProps`. No Node file loading. |
| `/adapters/rspress` | `src/adapters/rspress.tsx`           | Rspress host capabilities; requires the site's runtime and `@theme` resolution. Imported separately from the root.                                              |
| `/ssg`              | `src/ssg.tsx`, `src/ssg-generate.ts` | Node file loading. Exports the React Markdown component and HTML generator; no DOM or client styles.                                                            |
| `/embed`            | `src/embed.ts`                       | Parent-page DOM and message lifecycle; no React dependency. Requires a companion `embed.html` deployment.                                                       |
| `/auto-gesture`     | `src/auto-gesture.ts`                | Browser touch simulation for a painted `<lynx-view>`; no React dependency. Also exported from the root.                                                         |

Source file paths below describe implementation ownership, not additional
public package subpaths.

## File responsibilities

| File under `src/`                                | Responsibility                                                                                                       |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `config-types.ts`                                | `GoConfig`, host capability types, `PreviewTab` and `WebLoadingScreen`; type-only dependencies.                      |
| `config.tsx`                                     | React context, provider and fallback rendering hooks/components. Retains existing configuration and i18n re-exports. |
| `i18n.ts`                                        | Package chrome keys, catalogs, partial overrides and translation fallback; no runtime imports.                       |
| `example-preview/types.ts`                       | Instance props, preview modes and example metadata; type-only dependencies.                                          |
| `example-preview/index.tsx`                      | Compatibility re-exports for the component and its types.                                                            |
| `example-preview/example-preview.tsx`            | Rendering-path selection, metadata/source loading, initial entry and asset URL resolution, and UI composition.       |
| `example-preview/components/index.tsx`           | Compatibility re-export for `ExampleContent`.                                                                        |
| `example-preview/components/example-content.tsx` | Panels, tabs, layout, QR/deep-link controls, fullscreen and footer composition.                                      |
| `example-preview/components/lynx-preview.tsx`    | Raw `.web.bundle` preview: runtime loading, `<lynx-view>` lifecycle, sizing, refresh and gestures.                   |
| `example-preview/components/web-host-iframe.tsx` | Complete Web application iframe: navigation, same-origin preflight, load/error signals and reload.                   |
| `example-preview/components/ultra-lynx-view.tsx` | Public frameless raw-bundle host, body scroll ownership and Escape handling.                                         |
| `example-preview/hooks/`                         | Client detection, sizing, schema/tree selection and browser interaction hooks.                                       |
| `example-preview/utils/`                         | Existing data, URL, framework, fit and presentation helpers; see dependency limits below.                            |
| `ssg.tsx`                                        | React configuration bridge, disk loading and Markdown text generation.                                               |
| `ssg-generate.ts`                                | Disk loading and HTML generation without JSX or React runtime imports.                                               |
| `embed.ts`                                       | Serializable SDK options, messages and `mount/update/destroy`.                                                       |
| `adapters/rspress.tsx`                           | Maps host capabilities onto `GoConfig`; does not supply Go translations.                                             |

For a new metadata field, start in `example-preview/types.ts`, then update
each consuming renderer. For a chrome translation, use `i18n.ts` and its
UI consumer. For a Web runtime change, start in `lynx-preview.tsx`;
application navigation belongs in `web-host-iframe.tsx`.

## Dependency direction

Internal modules import a contract or helper from its owning file rather
than through the public root or a UI barrel.

- Shared types use `import type`, including React content types. Their
  emitted JavaScript must not depend on UI, styles or host integrations.
- `i18n.ts` is usable in Node without React, DOM, styles or file I/O.
  Extracting it does not change locale behavior or static copy coverage.
- Interactive components depend on configuration and shared contracts.
  They do not import `/ssg` or its Node file loading.
- Static code imports metadata types and pure helpers directly. The public
  `/ssg` entry may depend on React, but must work without DOM or styles.
- The embed SDK does not import the React host or root component entry.
  Its browser operations begin when `mount()` is called.
- Host adapters are opt-in. The root must not import Rspress runtime,
  `@theme` or Node-specific implementations.

Some helpers still mix responsibilities: `utils/tool.ts` contains schema
substitution and DOM scrolling; `utils/transform.tsx` builds trees with
React icon nodes. Treat these as client modules until the interactive
cleanup separates their data from presentation.

## Inputs and precedence

`GoConfig` supplies site capabilities and preferences. Instance props
describe one preview; metadata describes the example's published files.
They are resolved per field, not merged into one configuration object.

| Input                      | Current resolution                                                                                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Provider                   | The nearest provider supplies its complete `config` value, replacing any outer value. Without a provider, `exampleBasePath` is `/lynx-examples`.                                             |
| Tab and Web loading screen | Instance prop → provider option → component fallback. Availability and preview-image loading depend on resolved example data. `webPreview=false` disables Web and ignores a Web default tab. |
| Preview image              | Nonempty `img` prop → metadata `previewImage` → no image.                                                                                                                                    |
| Native framework           | Instance `nativeFramework` via `??` → metadata value → universal host behavior.                                                                                                              |
| Initial bundle             | Choose a branch by which selector is provided, not by whether a match is found. See the initial bundle rules below.                                                                          |
| Web entry                  | The initial entry's nonempty `webHostFile` takes precedence over `webFile`. QR entry selection and initial Web selection remain distinct state.                                              |
| URL roots                  | `exampleBasePath` is a URL path or full URL. Site-root paths use the host's idempotent `withBase`; cross-origin asset roots retain their own origin.                                         |
| Disk roots                 | `GoConfig.ssgExampleRoot` and HTML `exampleRoot` are Node filesystem paths. They are not resolved through `withBase`.                                                                        |
| Chrome text                | Partial `config.i18n` override → language catalog → English → raw key. An empty-string override is valid.                                                                                    |

Initial bundle selection uses mutually exclusive branches:

1. With a nonempty `defaultEntryFile`, try an exact file match, then a
   prefix match.
2. Only when `defaultEntryFile` is absent or empty, use a nonempty
   `defaultEntryName` to match by name.
3. Only when both selectors are absent or empty, use the first metadata
   entry.

An explicit selector with no match does not fall through to another
selector or the first entry.

`GoI18nCatalog` remains a complete dictionary: adding package keys requires
handwritten complete catalogs to add them. Partial `GoConfig.i18n`
overrides fall back automatically. Extend `GO_I18N_EN` or `GO_I18N_ZH`
when maintaining a complete custom catalog.

`Link`, `CodeBlock`, `NoSSR`, `useLang`, `useDark` and `withBase` are host
capabilities. `rightFooter` and `qrcodeNote` are caller content slots.
`LoadingComponent` is declared but unused by the built-in preview;
the Web implementations currently use `LoadingOverlay` directly.

## Rendering contracts

| Path            | Trigger and inputs                                                                                                        | Output and limits                                                                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ordinary SSR    | Render `<Go>` without selecting the Markdown branch.                                                                      | Interactive shell; browser lifecycle loads metadata, source and runtime. Does not read example files from disk.                                                                                                           |
| Static Markdown | `import.meta.env.SSG_MD` and a configured `SSGComponent`, or render `ExamplePreviewSSG` directly in Node with a provider. | Built-in component reads `ssgExampleRoot` and emits Markdown text inside a React `<p>` for the Rspress Markdown pipeline. Supports initial entry selection and highlight metadata; file/metadata read failures propagate. |
| Static HTML     | Call `generateSSGHTML({ exampleRoot, example, ... })`.                                                                    | HTML string with escaped text, first-entry information and code. Missing/unreadable files or metadata are tolerated. No entry-selection or highlight input. Implementation has no React runtime dependency.               |
| Embed           | SDK `mount()` creates an iframe; its host renders `<Go>`.                                                                 | Interactive component inside a separate page. Parent SDK has no React dependency; host requires React and the interactive package.                                                                                        |

`SSG_MD` without an `SSGComponent` retains the interactive branch.
Static outputs include a valid metadata version as fixed `v{version}`.
They do not render interactive controls, footer slots, QR notes or visual
styles, and ignore chrome version overrides. Static `mode="ultra"` does
not remove version text.

Locale behavior is not yet shared across all paths. Chrome normalizes
`zh-*` tags; Explorer scan links check exact `zh`; static intro dictionaries
use exact `en`/`zh`; framework URLs also accept `cn`. Loading/error and some
accessible text bypass the chrome catalog. The locale workstream in #105
will address these differences.

## Web and embed ownership

For a raw `webFile`, `LynxPreview` loads the Lynx runtime, creates
`<lynx-view>` and owns its refresh, responsive/fit sizing and automatic
gestures. Rendered state uses node observation with a timeout fallback.
`UltraLynxView` reuses this preview inside a frameless full-viewport shell.

For `webHostFile`, `WebHostIframe` creates an iframe and owns outer sizing,
navigation, reload and load/error presentation. The application owns its
runtime, bridges, `<lynx-view>`, inner viewport and first render. An iframe
`load` signal is not proof that the application has painted or is healthy.
Same-origin navigation uses an HTTP preflight; cross-origin navigation
does not require CORS access from Go.

The embed parent SDK and iframe host are a separate integration from a
Web application preview. The SDK resolves `embed.html` relative to its
own deployed module URL. Its companion host currently lives in
`example/src/embed-entry.tsx`; options and messages are duplicated.
Updates shallow-merge options, and updates before readiness are included
in initialization. Instance defaults are not a general controlled-state
reset API. The `seamless` option currently has no chrome-hiding effect.

## Remaining work

#105 tracks the next changes: share static loading/content while retaining
target-specific output; separate interactive data from panels and browser
state; move embed host behavior and protocol ownership into the package
with reproducible SDK/host deployment; then unify locale and copy.
The standalone demo's `readSSGMarkdown()` is still a separate approximation
and must be replaced in the static workstream.

Keep structural moves separate from behavioral changes. Update this guide
and the issue's progress table with each PR. Use the checks and installed
source-package validation in [CONTRIBUTING.md].

[#105]: https://github.com/lynx-community/go-web/issues/105
[CONTRIBUTING.md]: ../CONTRIBUTING.md
