import type React from 'react';
import type { PreviewTab, WebLoadingScreen } from '../config-types';
import type { AutoGestureOptions } from '../auto-gesture';
import type { SchemaOptionsData } from './hooks/use-switch-schema';
import type { WebPreviewMode } from './utils/resolve-web-preview';

export type ExamplePreviewMode = 'linked' | 'preview' | 'source' | 'ultra';

export interface ExamplePreviewProps {
  example: string;
  defaultFile?: string;
  /** Preview image/video URL. Site-root paths use the host's `withBase`. */
  img?: string;
  defaultEntryFile?: string;
  defaultEntryName?: string;
  highlight?: string | Record<string, string>;
  entry?: string | string[];
  schema?: string;
  /**
   * Custom content after all built-in footer actions, rendered as supplied.
   * Does not replace the example version; no custom content by default.
   */
  rightFooter?: React.ReactNode;
  /**
   * Caller content below the QR code's copy action and above the host selector.
   * Strings receive a default text callout; React nodes retain their styling.
   * Only renders in the QR tab; it does not change schemas or host compatibility.
   */
  qrcodeNote?: React.ReactNode;
  /**
   * Host schema choices; map keys identify each host.
   * Existing hosts retain user edits when options change. Unedited schemas
   * follow current defaults. Empty options preserve selection and edits;
   * removing a host from nonempty options clears its edits.
   * Incomplete URL edits remain drafts; QR and copy use the last valid schema.
   * An explicit `schema` takes priority.
   */
  schemaOptions?: SchemaOptionsData;
  langAlias?: Record<string, string>;
  mode?: ExamplePreviewMode;
  /**
   * Demonstrate a gesture-driven example with simulated touches once the web
   * preview has painted. A carousel that binds `touchstart`/`touchmove`/
   * `touchend` shows nothing here otherwise, because a desktop reader's mouse
   * never reaches it. See `@lynx-js/go-web/auto-gesture`.
   */
  autoGesture?: AutoGestureOptions;
  webPreviewMode?: WebPreviewMode;
  webPreview?: boolean;
  designWidth?: number;
  designHeight?: number;
  fitThresholdScale?: number;
  fitMinScale?: number;
  fit?: 'contain' | 'cover' | 'auto';
  /**
   * Override the default preview tab for this instance.
   * Takes precedence over the site-level `GoConfig.defaultTab`.
   *
   * - `'preview'` — static screenshot (requires `img`)
   * - `'web'`     — live web preview (requires `webHostFile` or `webFile`)
   * - `'qrcode'`  — QR code for Lynx Explorer
   */
  defaultTab?: PreviewTab;
  /**
   * What to show while the Web tab loads.
   * Takes precedence over the site-level `GoConfig.webLoadingScreen`.
   *
   * - `'overlay'` — spinner overlay inside the Web panel
   * - `'preview'` — keep the Preview image/video visible until `<lynx-view>`
   *   has painted, then reveal/switch to the Web tab. Soft refresh still uses
   *   the spinner overlay.
   *
   * When omitted, auto-selects `'preview'` if `defaultTab` is `'web'` and a
   * preview image exists; otherwise `'overlay'`. Explicit `'preview'` also
   * falls back to `'overlay'` when no preview image exists.
   */
  webLoadingScreen?: WebLoadingScreen;
  /**
   * Deep link URL template for opening the app locally.
   *
   * Supports templating with the currently selected entry URL:
   * - `{{{url}}}` -- raw entry URL
   * - `{{{urlEncoded}}}` -- `encodeURIComponent(entryUrl)`
   *
   * Example: `'lynxtron-go://open?url={{{urlEncoded}}}'`
   */
  deepLinkUrl?: string;
  /**
   * Native framework required by the bundle at runtime, e.g. `"lynxtron"` or
   * `"sparkling"`. Unset ⇒ no native framework dependency, universally
   * compatible (opens in Lynx Explorer by default). Prop overrides the value
   * declared in `example-metadata.json`.
   */
  nativeFramework?: string;
  /** @internal Force mobile mode for testing. */
  _forceMobile?: boolean;
}

export interface ExampleMetadata {
  name: string;
  /** Example version supplied by the metadata producer. */
  version?: string;
  files: string[];
  templateFiles: Array<{
    name: string;
    file: string;
    webFile?: string;
    /**
     * Complete Web application entry. It may be published at a site path root
     * such as `/<example>/index.html`. Takes precedence over `webFile`; the
     * application owns its runtime, bridges and `<lynx-view>`.
     */
    webHostFile?: string;
  }>;
  previewImage?: string;
  exampleGitBaseUrl?: string;
  /**
   * Native framework this example depends on at runtime (e.g. `"lynxtron"`).
   * Absent means no native framework dep — universally compatible.
   */
  nativeFramework?: string;
}
