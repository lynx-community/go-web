import type React from 'react';
import type { ExamplePreviewProps } from './example-preview/types';
import type { NativeFrameworkOverrides } from './example-preview/utils/native-frameworks';
import type { GoI18nOverrides } from './i18n';

export type PreviewTab = 'preview' | 'web' | 'qrcode';

/**
 * What to show while the Web preview loads its runtime / bundle.
 *
 * - `'overlay'` — built-in spinner overlay inside the Web panel (default)
 * - `'preview'` — keep the Preview image/video visible until `<lynx-view>` has
 *   painted, then reveal the live Web tab. Falls back to `'overlay'` when no
 *   preview image is available. Soft refresh always uses the spinner overlay.
 */
export type WebLoadingScreen = 'overlay' | 'preview';

export interface GoConfig {
  /** Base path for examples, e.g. '/lynx-examples' or '/examples' */
  exampleBasePath: string;
  /**
   * Default preview tab. Applies to all `<Go>` instances under this provider
   * unless overridden by the `defaultTab` prop on individual instances.
   */
  defaultTab?: PreviewTab;
  /**
   * Default Web-tab loading screen. Applies to all `<Go>` instances under this
   * provider unless overridden by the `webLoadingScreen` prop on instances.
   *
   * When omitted, each instance auto-selects `'preview'` if its `defaultTab`
   * is `'web'` and a preview image exists; otherwise `'overlay'`.
   */
  webLoadingScreen?: WebLoadingScreen;
  /** Explorer URLs for QR code scanning instructions */
  explorerUrl?: {
    cn?: string;
    en?: string;
  };
  /** Explorer app name, defaults to 'Lynx Explorer' */
  explorerText?: string;
  /**
   * Per-framework overrides for the built-in native framework registry, keyed
   * by `nativeFramework` (e.g. `lynxtron`). Use it to supply the URLs this
   * package can't own — where to download the host app, and where to send a
   * viewer whose device can't run the bundle:
   *
   * ```ts
   * nativeFrameworks: {
   *   lynxtron: {
   *     downloadUrl: { en: '/lynxtron/download', cn: '/zh/lynxtron/download' },
   *     learnMoreUrl: { en: '/lynxtron', cn: '/zh/lynxtron' },
   *   },
   * }
   * ```
   *
   * `platform` is not overridable — it's a property of the framework itself.
   * Site-root `learnMoreUrl` and `downloadUrl` paths use `withBase`.
   */
  nativeFrameworks?: NativeFrameworkOverrides;
  /**
   * The tiny `<Go/>` mark in the footer, ahead of the `example › file`
   * breadcrumb. It is printed in the same ink as the lettering around it and
   * lights up on hover as a link to this component's repo — so a reader who
   * wants the same code-plus-live-preview pane on their own site has somewhere
   * to click. (The footer's GitHub button goes to the example's source, which
   * is a different question.)
   *
   * `false` removes it; a string points it elsewhere, e.g. an internal mirror
   * or a page of your own about embedding it. Site-root paths use `withBase`.
   */
  poweredBy?: boolean | string;
  /** Custom error component for failed example loading */
  ErrorComponent?: React.ComponentType<{
    example: string;
    exampleBaseUrl: string;
  }>;
  /** SSG rendering component, used when import.meta.env.SSG_MD is true */
  SSGComponent?: React.ComponentType<ExamplePreviewProps>;
  /** Custom loading overlay component */
  LoadingComponent?: React.ComponentType<{ visible: boolean }>;
  /** Absolute disk path to examples directory, for built-in SSG component */
  ssgExampleRoot?: string;

  /**
   * Optional overrides for package-owned `go.*` chrome strings.
   * Prefer this over host i18n systems — `<Go>` never calls Rspress/site `useI18n`.
   */
  i18n?: GoI18nOverrides;

  // --- Framework adapter ---

  /**
   * Link component for QR scanning instructions. Default: a Semi-themed anchor.
   * Receives standard anchor props and an href resolved through `withBase`.
   */
  Link?: React.ComponentType<React.AnchorHTMLAttributes<HTMLAnchorElement>>;
  /**
   * Resolve site-root URLs for example data, `img`, Explorer links,
   * native-framework links and `poweredBy`. Default: identity.
   * External URLs, protocol-relative URLs, relative paths and schemes pass
   * through unchanged. Rspress consumers supply this through its adapter.
   *
   * The function must be idempotent: a path that already includes the base
   * must be returned unchanged, since callers may pass an already-based URL.
   */
  withBase?: (path: string) => string;
  /** Language detection hook. Default: () => 'en'. Selects builtin en/zh catalogs. */
  useLang?: () => string;
  /** Dark mode detection hook. Default: prefers-color-scheme media query */
  useDark?: () => boolean;
  /** Wrapper to suppress SSR rendering. Default: typeof window guard */
  NoSSR?: React.ComponentType<{ children: React.ReactNode }>;
  /** Syntax-highlighted code block component. Default: plain <pre><code> */
  CodeBlock?: React.ComponentType<{
    code: string;
    lang: string;
    onRendered?: () => void;
    shikiOptions?: Record<string, unknown>;
  }>;
}
