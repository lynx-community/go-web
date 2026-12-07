/** Known `go.*` chrome keys owned by this package. */
export type GoI18nKey =
  | 'go.preview'
  | 'go.qrcode'
  | 'go.files'
  | 'go.panels'
  | 'go.code.show'
  | 'go.code.hide'
  | 'go.preview.show'
  | 'go.preview.hide'
  | 'go.scan.message-1'
  | 'go.scan.message-2'
  | 'go.qrcode.copy-link'
  | 'go.qrcode.copied'
  | 'go.qrcode.entry'
  | 'go.openin'
  | 'go.deeplink.open.default'
  | 'go.deeplink.open.lynxtron'
  | 'go.deeplink.open.sparkling'
  | 'go.deeplink.hint-desktop'
  | 'go.deeplink.hint-mobile'
  | 'go.deeplink.download.default'
  | 'go.deeplink.download.lynxtron'
  | 'go.deeplink.download.sparkling'
  | 'go.deeplink.or'
  | 'go.openin.show-qrcode'
  | 'go.ultra'
  | 'go.ultra.exit'
  | 'go.refresh'
  | 'go.example.version.label'
  | 'go.example.version.description'
  | 'go.poweredby'
  | 'go.poweredby.cta';

/** Complete catalog for package-owned chrome strings. */
export type GoI18nCatalog = Record<GoI18nKey, string>;

/**
 * Partial overrides for package-owned chrome strings (never via host i18n hooks).
 * Also accepts `go.deeplink.open.{nativeFramework}` and
 * `go.deeplink.download.{nativeFramework}` for custom frameworks.
 */
export type GoI18nOverrides = Partial<
  Record<
    GoI18nKey | `go.deeplink.open.${string}` | `go.deeplink.download.${string}`,
    string
  >
>;

export const GO_I18N_EN: GoI18nCatalog = {
  'go.preview': 'Preview',
  'go.qrcode': 'QR Code',
  'go.files': 'Files',
  'go.panels': 'Panel visibility controls',
  'go.code.show': 'Show code',
  'go.code.hide': 'Hide code',
  'go.preview.show': 'Show preview',
  'go.preview.hide': 'Hide preview',
  'go.scan.message-1': 'Scan the QR code with',
  'go.scan.message-2': 'to preview on device.',
  'go.qrcode.copy-link': 'Copy link',
  'go.qrcode.copied': 'Copied!',
  'go.qrcode.entry': 'Entry:',
  'go.openin': 'Open',
  // Deep-link button label. Key is suffixed by `nativeFramework` (from
  // metadata or prop); `.default` is used when no native framework is
  // required (universal bundle, opens in Lynx Explorer).
  'go.deeplink.open.default': 'Open in Lynx Explorer',
  'go.deeplink.open.lynxtron': 'Open in Lynxtron Go',
  'go.deeplink.open.sparkling': 'Open in Sparkling',
  'go.deeplink.hint-desktop': 'desktop only',
  'go.deeplink.hint-mobile': 'mobile only',
  // Shown only after a deep-link click goes unanswered, replacing the button in
  // place — so the copy has to explain why it changed, not just offer a
  // download. Suffixed by `nativeFramework` like the `open` keys above.
  'go.deeplink.download.default': "Didn't open? Get Lynx Explorer",
  'go.deeplink.download.lynxtron': "Didn't open? Get Lynxtron Go",
  'go.deeplink.download.sparkling': "Didn't open? Get Sparkling",
  'go.deeplink.or': 'or',
  'go.openin.show-qrcode': 'Show QR Code',
  'go.ultra': 'Open frameless',
  'go.ultra.exit': 'Exit frameless',
  'go.refresh': 'Refresh',
  'go.example.version.label': 'v',
  'go.example.version.description': 'Example version:',
  // The hover-revealed `<Go/>` mark in the footer. The title names the thing;
  // the CTA answers the only question the mark is there to answer.
  'go.poweredby': 'Powered by <Go/>',
  'go.poweredby.cta': 'Want one on your own site? Open the repo',
};

export const GO_I18N_ZH: GoI18nCatalog = {
  'go.preview': '预览',
  'go.qrcode': '二维码',
  'go.files': '文件',
  'go.panels': '面板显示控制',
  'go.code.show': '显示代码',
  'go.code.hide': '隐藏代码',
  'go.preview.show': '显示预览',
  'go.preview.hide': '隐藏预览',
  'go.scan.message-1': '请下载',
  'go.scan.message-2': '扫描二维码预览',
  'go.qrcode.copy-link': '复制链接',
  'go.qrcode.copied': '已复制',
  'go.qrcode.entry': '入口',
  'go.openin': '打开',
  'go.deeplink.open.default': '在 Lynx Explorer 中打开',
  'go.deeplink.open.lynxtron': '在 Lynxtron Go 中打开',
  'go.deeplink.open.sparkling': '在 Sparkling 中打开',
  'go.deeplink.hint-desktop': '仅桌面',
  'go.deeplink.hint-mobile': '仅移动端',
  'go.deeplink.download.default': '没有打开？获取 Lynx Explorer',
  'go.deeplink.download.lynxtron': '没有打开？获取 Lynxtron Go',
  'go.deeplink.download.sparkling': '没有打开？获取 Sparkling',
  'go.deeplink.or': '或',
  'go.openin.show-qrcode': '显示二维码',
  'go.ultra': '打开无边框',
  'go.ultra.exit': '退出无边框',
  'go.refresh': '刷新',
  'go.example.version.label': 'v',
  'go.example.version.description': '示例版本：',
  'go.poweredby': '由 <Go/> 驱动',
  'go.poweredby.cta': '想在自己的网站上使用？打开仓库',
};

export const BUILTIN_I18N: Record<'en' | 'zh', GoI18nCatalog> = {
  en: GO_I18N_EN,
  zh: GO_I18N_ZH,
};

/** @deprecated Use {@link GO_I18N_EN}. Kept for existing imports. */
export const DEFAULT_I18N: Record<string, string> = GO_I18N_EN;

function resolveBuiltinLang(lang: string): 'en' | 'zh' {
  const base = lang.toLowerCase().split(/[-_]/)[0] ?? 'en';
  return base === 'zh' ? 'zh' : 'en';
}

/**
 * Resolve a `go.*` chrome string from package catalogs.
 * Order: config `i18n` override → builtin for `lang` → English → raw key.
 * Host site i18n systems (Rspress, etc.) are intentionally not consulted.
 */
export function translateGoI18n(
  key: string,
  lang: string = 'en',
  overrides?: GoI18nOverrides,
): string {
  const fromOverride = overrides?.[key as keyof GoI18nOverrides];
  if (typeof fromOverride === 'string') return fromOverride;

  const builtin = BUILTIN_I18N[resolveBuiltinLang(lang)];
  return builtin[key as GoI18nKey] ?? GO_I18N_EN[key as GoI18nKey] ?? key;
}
