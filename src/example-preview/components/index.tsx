import { IconChevronRightStroked, IconList } from '@douyinfe/semi-icons';
import {
  Button,
  Radio,
  RadioGroup,
  Select,
  SideSheet,
  Space,
  TabPane,
  Tabs,
  Toast,
  Typography,
} from '@douyinfe/semi-ui';
import { QRCodeSVG } from 'qrcode.react';
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { CodeView } from './code-view';
import { ExampleVersion } from './example-version';
import { FileTree } from './file-tree';
import { DeepLinkRow, FloatingDeepLink, OpenInHint } from './open-in-panel';
import { PoweredByGo } from './powered-by';
import { PreviewImg } from './preview-img';
import { SplitPane } from './split-pane';
import type { SplitPaneHandle } from './split-pane';
import { SwitchSchema } from './switch-schema';

import type { PreviewTab, WebLoadingScreen } from '../../config';
import { DefaultNoSSR, translateGoI18n, useGoConfig } from '../../config';
import { useIsMobile } from '../hooks/use-is-mobile';
import { useSwitchSchema } from '../hooks/use-switch-schema';
import type { SchemaOptionsData } from '../hooks/use-switch-schema';
import { useTreeController } from '../hooks/use-tree-controller';
import {
  IconCopyLink,
  IconExitFullscreen,
  IconFullscreen,
  IconGithub,
  IconOpenExternal,
  IconPanelToggle,
  IconRefresh,
} from '../utils/icon';
import {
  getFrameworkConfig,
  getFrameworkPlatform,
  resolveLocalizedUrl,
} from '../utils/native-frameworks';
import { isQrAllowed, resolveOpenIn } from '../utils/open-in-mode';
import type { WebPreviewMode } from '../utils/resolve-web-preview';
import { tabScrollToTop } from '../utils/tool';
import { resolveSiteUrl } from '../utils/site-url';

const WebIframe = React.lazy(() =>
  import('./web-iframe').then((module) => ({ default: module.WebIframe })),
);
const WebHostIframe = React.lazy(() =>
  import('./web-host-iframe').then((module) => ({
    default: module.WebHostIframe,
  })),
);

import s from './index.module.scss';

/** Desktop screenshots are wide: their preview takes this share of the width. */
const DESKTOP_PREVIEW_RATIO = 2 / 3;

const DEFAULT_EXPLORER_URL_CN =
  '/zh/guide/start/quick-start.html#download-lynx-explorer,ios-simulator-platform=macos-arm64,explorer-platform=ios-simulator';

const DEFAULT_EXPLORER_URL_EN =
  '/guide/start/quick-start.html#download-lynx-explorer,ios-simulator-platform=macos-arm64,explorer-platform=ios-simulator';

enum PreviewType {
  Preview = 'Preview',
  QRCode = 'QRCode',
  Web = 'Web',
}

import type { ExamplePreviewMode } from '../index';
import type { AutoGestureOptions } from '../../auto-gesture';

interface ExampleContentProps {
  fileNames: string[];
  previewImage: string;
  currentFileName: string;
  currentFile: string;
  updateCurrentName: (v: string) => void;
  isAssetFile: boolean;
  name: string;
  directory?: string;
  currentEntryFileUrl: string;
  currentEntry: string;
  entryFiles?: { name: string; file: string }[];
  setCurrentEntry: (v: string) => void;
  highlight?: string;
  entry?: string | string[];
  defaultWebPreviewFile?: string;
  /** Whether defaultWebPreviewFile is a complete Web application entry. */
  defaultWebPreviewHost?: boolean;
  initState: boolean;
  version?: string;
  rightFooter?: React.ReactNode;
  qrcodeNote?: React.ReactNode;
  schemaOptions?: SchemaOptionsData;
  exampleGitBaseUrl?: string;
  langAlias?: Record<string, string>;
  defaultTab?: PreviewTab;
  webLoadingScreen?: WebLoadingScreen;
  mode?: ExamplePreviewMode;
  autoGesture?: AutoGestureOptions;
  webPreviewMode?: WebPreviewMode;
  designWidth?: number;
  designHeight?: number;
  fitThresholdScale?: number;
  fitMinScale?: number;
  fit?: 'contain' | 'cover' | 'auto';
  deepLinkUrl?: string;
  /** Native framework required by this bundle at runtime (e.g. `"lynxtron"`). */
  nativeFramework?: string;
  /** @internal Force mobile mode for testing in the standalone example. */
  _forceMobile?: boolean;
}

export function ExampleContent({
  fileNames,
  previewImage,
  currentFileName,
  currentFile,
  updateCurrentName,
  isAssetFile,
  name,
  directory,
  currentEntryFileUrl,
  currentEntry,
  setCurrentEntry,
  entryFiles,
  highlight,
  entry,
  defaultWebPreviewFile,
  defaultWebPreviewHost = false,
  initState,
  version,
  rightFooter,
  qrcodeNote,
  schemaOptions,
  exampleGitBaseUrl,
  langAlias,
  defaultTab,
  webLoadingScreen,
  mode = 'linked',
  autoGesture,
  webPreviewMode = 'responsive',
  designWidth = 375,
  designHeight = 812,
  fitThresholdScale = 1.0,
  fitMinScale = 0.5,
  fit = 'cover',
  deepLinkUrl,
  nativeFramework,
  _forceMobile,
}: ExampleContentProps) {
  const {
    explorerUrl,
    explorerText,
    i18n: i18nOverrides,
    nativeFrameworks,
    poweredBy,
    withBase,
    useLang: useLangHook,
    NoSSR: NoSSRComponent = DefaultNoSSR,
    Link: LinkComponent = 'a',
  } = useGoConfig();
  const LYNX_EXPLORER_URL_CN = explorerUrl?.cn || DEFAULT_EXPLORER_URL_CN;
  const LYNX_EXPLORER_URL_EN = explorerUrl?.en || DEFAULT_EXPLORER_URL_EN;
  const lynxExplorerText = explorerText || 'Lynx Explorer';

  // Auto: Preview cover when landing on Web with a screenshot; otherwise spinner.
  // Landing on Preview and later clicking Web keeps overlay — re-showing the
  // same screenshot as a "loading" cover after leaving it feels redundant.
  const resolvedWebLoadingScreen: WebLoadingScreen =
    webLoadingScreen ??
    (defaultTab === 'web' && previewImage ? 'preview' : 'overlay');

  const { treeData, doChangeExpand, selectedKeys, expandedKeys, entryData } =
    useTreeController({ fileNames, value: currentFileName, entry });
  const [showPreview, setShowPreview] = useState(mode !== 'source');
  const [showCode, setShowCode] = useState(mode !== 'preview');
  const [showFileTree, setShowFileTree] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const splitPaneRef = useRef<SplitPaneHandle>(null);
  const [isVertical, setIsVertical] = useState(false);
  const [fullscreenMode, setFullscreenMode] = useState<'off' | 'all' | 'ultra'>(
    'off',
  );
  const isUltra = fullscreenMode === 'ultra';
  const isUltraRef = useRef(false);
  isUltraRef.current = isUltra;
  // Soft-refresh of the Web preview. Raw bundles call <lynx-view>.reload();
  // complete Web hosts remount their iframe.
  const [webReloadKey, setWebReloadKey] = useState(0);
  const [canRefreshWeb, setCanRefreshWeb] = useState(false);
  // Web paint / error signals — used when Preview acts as the Web loading screen.
  const [webRendered, setWebRendered] = useState(false);
  const [webLoadError, setWebLoadError] = useState<string | null>(null);
  // True after the first successful paint for the current web src. Soft refresh
  // clears `webRendered` temporarily but leaves this set so we use the spinner
  // overlay instead of flashing the Preview cover again.
  const [webHasPaintedOnce, setWebHasPaintedOnce] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // Freeze orientation while ultra so layout thrashing doesn't fight
        // the chromeless shell (and avoid unnecessary SplitPane work).
        if (isUltraRef.current) return;
        setIsVertical(entry.contentRect.width <= 600);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [previewType, setPreviewType] = useState(() => {
    if (defaultTab === 'preview' && previewImage) return PreviewType.Preview;
    if (defaultTab === 'qrcode') return PreviewType.QRCode;
    // 'web' can't resolve synchronously (metadata loads async); handled below.
    return previewImage ? PreviewType.Preview : PreviewType.QRCode;
  });

  // Use Preview as the Web loading cover when requested and a preview image exists.
  const usePreviewAsLoading =
    resolvedWebLoadingScreen === 'preview' && Boolean(previewImage);

  // Switch to Web tab once async metadata resolves.
  // With `webLoadingScreen='preview'`, defer until the live view has painted
  // (or failed) so Preview stays on screen as the loading screen. Do not yank
  // the user away if they manually selected QR meanwhile.
  useEffect(() => {
    if (defaultTab !== 'web' || !defaultWebPreviewFile) return;
    if (!usePreviewAsLoading) {
      setPreviewType(PreviewType.Web);
      return;
    }
    if (!webRendered && !webLoadError) return;
    setPreviewType((prev) =>
      prev === PreviewType.QRCode ? prev : PreviewType.Web,
    );
  }, [
    defaultTab,
    defaultWebPreviewFile,
    usePreviewAsLoading,
    webRendered,
    webLoadError,
  ]);

  // Reset paint state when the Web preview URL changes (entry switch).
  useEffect(() => {
    setWebRendered(false);
    setWebLoadError(null);
    setCanRefreshWeb(false);
    setWebHasPaintedOnce(false);
  }, [defaultWebPreviewFile]);

  const switchSchema = useSwitchSchema({
    currentEntryFileUrl,
    optionsData: schemaOptions,
  });
  const { hasPreview, hasWebPreview } = useMemo(() => {
    const count =
      Number(Boolean(previewImage)) +
      Number(Boolean(currentEntry)) +
      Number(Boolean(defaultWebPreviewFile));
    return {
      hasPreview: count >= 1,
      hasWebPreview: Boolean(defaultWebPreviewFile),
    };
  }, [previewImage, currentEntry, defaultWebPreviewFile]);
  const [tmpCurrentFileName, setTmpCurrentFileName] = useState('');
  // Package-owned chrome strings (+ optional config.i18n overrides). Never
  // call host/Rspress useI18n — missing site keys must not crash <Go>.
  const lang = useLangHook ? useLangHook() : 'en';
  const t = (key: string) => translateGoI18n(key, lang, i18nOverrides);

  // While Web is selected but not yet painted, keep Preview visible on top as
  // the loading cover. Soft refresh skips this path (`webHasPaintedOnce`) so the
  // spinner overlay handles reloads instead of flashing the screenshot.
  //
  // For `defaultTab='web'` + preview loading, also keep Web mounted with
  // `show=true` under Preview before the radio switches — so the bundle loads
  // with real layout instead of only the hidden preload path.
  const awaitingWebReveal =
    usePreviewAsLoading &&
    defaultTab === 'web' &&
    previewType === PreviewType.Preview &&
    Boolean(defaultWebPreviewFile) &&
    !webRendered &&
    !webLoadError &&
    !webHasPaintedOnce;
  const webSelected = previewType === PreviewType.Web || isUltra;
  const showPreviewAsCover =
    (usePreviewAsLoading &&
      webSelected &&
      !isUltra &&
      !webRendered &&
      !webLoadError &&
      !webHasPaintedOnce) ||
    awaitingWebReveal;
  const previewPanelActive =
    previewType === PreviewType.Preview || showPreviewAsCover;
  const webPanelActive = webSelected || awaitingWebReveal;
  // Same conditions as the Preview cover — don't hint-load when Web is only
  // hidden-preloading (e.g. defaultTab=preview + explicit webLoadingScreen).
  const webTabLoadingHint = showPreviewAsCover;

  // Lock body scroll while in widget fullscreen / frameless.
  // CSS class keeps <lynx-view> mounted (no remount on enter/exit).
  // Esc / browser Back: frameless → first-level fullscreen → off.
  const framelessHistRef = useRef(false);

  useEffect(() => {
    if (fullscreenMode === 'off') {
      const el = boxRef.current;
      if (el) setIsVertical(el.getBoundingClientRect().width <= 600);
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (fullscreenMode === 'ultra') {
        // Prefer history.back() so Esc and mobile Back share one exit path.
        if (framelessHistRef.current) {
          history.back();
        } else {
          setFullscreenMode('all');
        }
      } else {
        setFullscreenMode('off');
        setShowCode(true);
      }
    };
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleEscape);
    };
  }, [fullscreenMode]);

  // Frameless: push a history entry so mobile Back / swipe-back exits safely
  // (same path as Esc on desktop). popstate → first-level fullscreen.
  useEffect(() => {
    if (fullscreenMode !== 'ultra') return;

    history.pushState({ __goFrameless: true }, '');
    framelessHistRef.current = true;

    const onPopState = () => {
      framelessHistRef.current = false;
      setFullscreenMode('all');
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      // Left frameless without Back — drop our history entry if still on top.
      if (framelessHistRef.current) {
        framelessHistRef.current = false;
        if (
          typeof history.state === 'object' &&
          history.state &&
          (history.state as { __goFrameless?: boolean }).__goFrameless
        ) {
          history.back();
        }
      }
    };
  }, [fullscreenMode]);

  const enterFrameless = () => {
    if (!hasWebPreview) return;
    setPreviewType(PreviewType.Web);
    setShowPreview(true);
    setShowCode(false);
    setFullscreenMode('ultra');
  };

  const getContainer = () => containerRef.current as HTMLDivElement;
  const onFileSelect = (v: string) => {
    setShowFileTree(false);
    updateCurrentName(v);
    if (!entryData?.find((val) => val.value === v)) {
      setTmpCurrentFileName(v);
    }
  };

  // Deep-link template: an explicit `deepLinkUrl` prop overrides the framework's
  // default scheme (e.g. lynxtron → lynxtron-go://…). Universal bundles have no
  // default, so they only offer a deep link when one is passed explicitly.
  const frameworkConfig = getFrameworkConfig(nativeFramework, nativeFrameworks);
  const deepLinkTemplate = deepLinkUrl || frameworkConfig?.deepLinkScheme || '';
  // Site-supplied URLs (see `GoConfig.nativeFrameworks`): where to get the host
  // app, and where to send someone whose device can't run this bundle.
  const frameworkDownloadPath = resolveLocalizedUrl(
    frameworkConfig?.downloadUrl,
    lang,
  );
  const frameworkLearnMorePath = resolveLocalizedUrl(
    frameworkConfig?.learnMoreUrl,
    lang,
  );
  const frameworkDownloadUrl = frameworkDownloadPath
    ? resolveSiteUrl(frameworkDownloadPath, withBase)
    : undefined;
  const frameworkLearnMoreUrl = frameworkLearnMorePath
    ? resolveSiteUrl(frameworkLearnMorePath, withBase)
    : undefined;

  const resolvedDeepLinkUrl = useMemo(() => {
    if (!deepLinkTemplate) return '';
    const url = deepLinkTemplate
      .split('{{{urlEncoded}}}')
      .join(encodeURIComponent(currentEntryFileUrl))
      .split('{{{url}}}')
      .join(currentEntryFileUrl);
    // Drop dangerous schemes so a config-supplied deep link can't execute
    // in-page when clicked (e.g. `javascript:` / `data:` / `vbscript:`).
    if (/^\s*(javascript|data|vbscript):/i.test(url)) return '';
    return url;
  }, [deepLinkTemplate, currentEntryFileUrl]);
  const canOpenDeepLink = useMemo(() => {
    if (!deepLinkTemplate) return false;
    const needsUrl =
      deepLinkTemplate.includes('{{{url}}}') ||
      deepLinkTemplate.includes('{{{urlEncoded}}}');
    return needsUrl ? Boolean(currentEntryFileUrl) : true;
  }, [deepLinkTemplate, currentEntryFileUrl]);

  // The QR encodes the entry URL for universal bundles (Lynx Explorer picks it
  // up), or the resolved deep link for a framework (scanning opens that app).
  const qrcodeUrl = nativeFramework
    ? resolvedDeepLinkUrl
    : switchSchema.schemaWithTemplateUrl || currentEntryFileUrl;

  const isMobileUA = useIsMobile();
  const isMobile = _forceMobile ?? isMobileUA;

  // `qrAllowed` is synchronous (depends only on `nativeFramework`), so a
  // universal bundle never transiently loses its QR tab before the entry loads.
  const qrAllowed = isQrAllowed(nativeFramework);
  const plan = useMemo(
    () =>
      resolveOpenIn({
        nativeFramework,
        isMobile,
        hasDeepLink: Boolean(deepLinkTemplate),
        hasEntry: Boolean(currentEntry),
      }),
    [nativeFramework, isMobile, deepLinkTemplate, currentEntry],
  );

  // Redirect away from the QR tab when the framework never offers one (a
  // desktop framework like Lynxtron). Gated on the synchronous `qrAllowed`, not
  // the async entry state, so a universal bundle keeps its QR tab while loading.
  useEffect(() => {
    if (previewType === PreviewType.QRCode && !qrAllowed) {
      setPreviewType(
        previewImage
          ? PreviewType.Preview
          : hasWebPreview
            ? PreviewType.Web
            : PreviewType.Preview,
      );
    }
  }, [qrAllowed]);

  // Non-QR "open" surface for desktop frameworks: the floating deep link
  // (desktop) or the "open on desktop" hint (mobile).
  const renderOpenIn = () => {
    if (qrAllowed) return null;
    if (plan.showDeepLink) {
      return (
        <FloatingDeepLink
          resolvedDeepLinkUrl={resolvedDeepLinkUrl}
          canOpenDeepLink={canOpenDeepLink}
          nativeFramework={nativeFramework}
          downloadUrl={frameworkDownloadUrl}
          t={t}
        />
      );
    }
    if (plan.hintPlatform) {
      return (
        <OpenInHint
          nativeFramework={nativeFramework}
          frameworkConfig={frameworkConfig}
          learnMoreUrl={frameworkLearnMoreUrl}
          platform={plan.hintPlatform}
          t={t}
        />
      );
    }
    return null;
  };

  const showCodeTab = entryData && entryData?.length > 1;

  const renderCodeWrap = () => (
    <div className={s['code-wrap']}>
      <div className={s['code-tab-container']}>
        {showCodeTab && (
          <div
            className={s['code-tab']}
            ref={(tabsRef) => {
              tabScrollToTop(tabsRef);
            }}
          >
            <Tabs
              activeKey={currentFileName}
              onChange={(v) => updateCurrentName(v)}
              size="small"
              preventScroll={true}
              onTabClose={() => {
                updateCurrentName(entryData[entryData.length - 1].value);
                setTmpCurrentFileName('');
              }}
            >
              {entryData.map((file) => (
                <TabPane
                  key={file.value}
                  itemKey={file.value}
                  tab={file.label}
                />
              ))}
              {tmpCurrentFileName && (
                <TabPane
                  key={tmpCurrentFileName}
                  itemKey={tmpCurrentFileName}
                  tab={tmpCurrentFileName?.split('/').pop()}
                  closable={true}
                />
              )}
            </Tabs>
          </div>
        )}
        <div
          className={`${s['code-view-container']} ${showCodeTab ? s['code-view-container-tab-show'] : ''}`}
          tabIndex={showCode ? 0 : -1}
          role="region"
          aria-label={currentFileName || name}
        >
          <CodeView
            currentFileName={currentFileName}
            currentFile={currentFile}
            isAssetFile={isAssetFile}
            highlight={highlight}
            langAlias={langAlias}
          />
        </div>
      </div>
      {(mode === 'source' || !hasPreview || !showPreview) && renderOpenIn()}
    </div>
  );

  const previewOptionCount = useMemo(
    () =>
      [
        Boolean(previewImage),
        Boolean(hasWebPreview),
        Boolean(currentEntry) && qrAllowed,
      ].filter(Boolean).length,
    [previewImage, hasWebPreview, currentEntry, qrAllowed],
  );

  const renderPreviewWrap = () => (
    <div className={s['preview-wrap']}>
      <div className={s['preview-wrap-content']}>
        <div className={s['preview-header']}>
          <div style={{ width: 24, flexShrink: 0 }} />
          {/* Show the tab switcher when there's at least one preview option.
              A single option still renders it so the active tab stays
              selectable (e.g. a web-only example whose previewType would
              otherwise not match any visible panel). */}
          {previewOptionCount >= 1 ? (
            <RadioGroup
              onChange={(e) => setPreviewType(e.target.value)}
              value={previewType}
              type="button"
              style={{
                display: 'flex',
                flex: 1,
                minWidth: 0,
                justifyContent: 'center',
              }}
            >
              {initState ? (
                <>
                  {previewImage && (
                    <Radio value={PreviewType.Preview}>{t('go.preview')}</Radio>
                  )}
                  {hasWebPreview && (
                    <Radio value={PreviewType.Web}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        Web
                        {/* Hint that Web is loading under the Preview cover. */}
                        {webTabLoadingHint && (
                          <span
                            className={s['web-tab-spinner']}
                            aria-label="Loading"
                          />
                        )}
                      </span>
                    </Radio>
                  )}
                  {currentEntry && qrAllowed && (
                    <Radio value={PreviewType.QRCode}>{t('go.qrcode')}</Radio>
                  )}
                </>
              ) : (
                <div style={{ width: '100%', height: '32px' }}></div>
              )}
            </RadioGroup>
          ) : (
            <div style={{ flex: 1 }} />
          )}
          {/* First-level fullscreen: "open frameless" sits next to shrink.
              Frameless = <lynx-view> dominates the full browser viewport
              (incl. safe-area) — not OS desktop fullscreen. */}
          {fullscreenMode === 'all' && hasWebPreview && (
            <Button
              theme="borderless"
              icon={
                <IconOpenExternal
                  style={{ color: 'var(--semi-color-text-2)' }}
                />
              }
              type="tertiary"
              size="small"
              title={t('go.ultra')}
              aria-label={t('go.ultra')}
              onClick={enterFrameless}
            />
          )}
          {/* Soft refresh sits immediately beside fullscreen (same Button
              size/theme). Only after the initial Web preview has loaded. */}
          {hasWebPreview &&
            previewType === PreviewType.Web &&
            canRefreshWeb && (
              <Button
                theme="borderless"
                icon={
                  <IconRefresh style={{ color: 'var(--semi-color-text-2)' }} />
                }
                type="tertiary"
                size="small"
                title={t('go.refresh')}
                aria-label={t('go.refresh')}
                onClick={() => setWebReloadKey((v) => v + 1)}
              />
            )}
          <Button
            theme="borderless"
            icon={
              fullscreenMode !== 'off' ? (
                <IconExitFullscreen
                  style={{ color: 'var(--semi-color-text-2)' }}
                />
              ) : (
                <IconFullscreen style={{ color: 'var(--semi-color-text-2)' }} />
              )
            }
            type="tertiary"
            size="small"
            onClick={() => {
              if (fullscreenMode !== 'off') {
                setFullscreenMode('off');
                setShowCode(true);
              } else {
                splitPaneRef.current?.ensureSecondMinSize(320);
                setFullscreenMode('all');
                setShowCode(false);
              }
            }}
          />
        </div>
        <div className={s['preview-body']}>
          {previewType === PreviewType.QRCode && currentEntry && qrAllowed && (
            <div className={s['preview-panel']}>
              <div className={s.qrcode}>
                {/* Lynx-Explorer scan hint is universal-only; a framework QR
                      opens that framework's own app when scanned. */}
                {!nativeFramework && (
                  <Typography.Text
                    size="small"
                    type="tertiary"
                    style={{ margin: '28px 12px', textAlign: 'center' }}
                  >
                    {t('go.scan.message-1')}{' '}
                    <LinkComponent
                      className={
                        LinkComponent === 'a' ? s['scan-link'] : undefined
                      }
                      href={resolveSiteUrl(
                        lang === 'zh'
                          ? LYNX_EXPLORER_URL_CN
                          : LYNX_EXPLORER_URL_EN,
                        withBase,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {lynxExplorerText}
                    </LinkComponent>{' '}
                    {t('go.scan.message-2')}
                  </Typography.Text>
                )}
                <div className={s['qrcode-svg']}>
                  <QRCodeSVG value={qrcodeUrl} />
                </div>
                <div style={{ marginBottom: '32px' }}>
                  <CopyToClipboard
                    onCopy={() => {
                      Toast.success(t('go.qrcode.copied'));
                    }}
                    text={qrcodeUrl}
                  >
                    <Button
                      type="tertiary"
                      style={{ fontSize: '12px' }}
                      icon={<IconCopyLink style={{ fontSize: '16px' }} />}
                    >
                      {t('go.qrcode.copy-link')}
                    </Button>
                  </CopyToClipboard>
                </div>
                {qrcodeNote != null &&
                qrcodeNote !== false &&
                qrcodeNote !== '' ? (
                  <div className={s['qrcode-note']}>
                    {typeof qrcodeNote === 'string' ? (
                      <p className={s['qrcode-note-text']}>{qrcodeNote}</p>
                    ) : (
                      qrcodeNote
                    )}
                  </div>
                ) : null}
                {!nativeFramework && schemaOptions && (
                  <SwitchSchema {...switchSchema} />
                )}
                <div className={s['qrcode-entry']}>
                  <Typography.Text
                    size="small"
                    type="tertiary"
                    style={{ marginRight: '12px', flexShrink: 0 }}
                  >
                    {t('go.qrcode.entry')}
                  </Typography.Text>
                  <Select
                    style={{ width: '100%', maxWidth: '200px' }}
                    value={currentEntry}
                    onChange={(v) => setCurrentEntry(v as string)}
                  >
                    {entryFiles?.map((file) => (
                      <Select.Option key={file.name} value={file.name}>
                        {file.name}
                      </Select.Option>
                    ))}
                  </Select>
                </div>
                {/* Additive deep link, only when the plan offers one here
                      (universal + configured, or sparkling on mobile). */}
                {plan.showDeepLink && (
                  <DeepLinkRow
                    resolvedDeepLinkUrl={resolvedDeepLinkUrl}
                    canOpenDeepLink={canOpenDeepLink}
                    nativeFramework={nativeFramework}
                    downloadUrl={frameworkDownloadUrl}
                    t={t}
                  />
                )}
              </div>
            </div>
          )}
          {previewImage && (
            <div
              className={s['preview-panel']}
              style={{
                zIndex: previewPanelActive ? 2 : 0,
                visibility: previewPanelActive ? 'visible' : 'hidden',
                pointerEvents: previewPanelActive ? 'auto' : 'none',
              }}
            >
              <PreviewImg
                previewImage={previewImage}
                active={previewPanelActive}
              />
            </div>
          )}
          {hasWebPreview && (
            <div
              className={s['preview-panel']}
              style={{
                // Sit under the Preview cover while loading; jump above once revealed.
                zIndex: webPanelActive && !showPreviewAsCover ? 1 : 0,
                visibility: webPanelActive ? 'visible' : 'hidden',
                pointerEvents:
                  webPanelActive && !showPreviewAsCover ? 'auto' : 'none',
              }}
            >
              <NoSSRComponent>
                <Suspense fallback={<div>Loading...</div>}>
                  {defaultWebPreviewHost ? (
                    <WebHostIframe
                      show={webPanelActive}
                      src={defaultWebPreviewFile || ''}
                      reloadKey={webReloadKey}
                      onCanRefreshChange={setCanRefreshWeb}
                      hideOverlay={showPreviewAsCover}
                      onLoadStateChange={({ rendered, error }) => {
                        setWebRendered(rendered);
                        setWebLoadError(error);
                        if (rendered) setWebHasPaintedOnce(true);
                      }}
                    />
                  ) : (
                    <WebIframe
                      show={webPanelActive}
                      src={defaultWebPreviewFile || ''}
                      autoGesture={autoGesture}
                      webPreviewMode={webPreviewMode}
                      designWidth={designWidth}
                      designHeight={designHeight}
                      fitThresholdScale={fitThresholdScale}
                      fitMinScale={fitMinScale}
                      fit={fit}
                      reloadKey={webReloadKey}
                      onCanRefreshChange={setCanRefreshWeb}
                      hideOverlay={showPreviewAsCover}
                      onLoadStateChange={({ rendered, error }) => {
                        setWebRendered(rendered);
                        setWebLoadError(error);
                        if (rendered) setWebHasPaintedOnce(true);
                      }}
                    />
                  )}
                </Suspense>
              </NoSSRComponent>
            </div>
          )}
        </div>
        {/* Only in the visible preview pane — renderCodeWrap() renders it when
            the preview is hidden, so the two never render at once. */}
        {showPreview && !isUltra && renderOpenIn()}
      </div>
    </div>
  );

  return (
    <div
      className={`${s.box} ${fullscreenMode !== 'off' ? s['box-fullscreen'] : ''} ${isUltra ? s['box-ultra'] : ''} ${!showCode ? s['box-code-collapsed'] : ''} ${hasPreview && !showPreview ? s['box-preview-collapsed'] : ''}`}
      ref={boxRef}
    >
      <div className={s.container} ref={containerRef}>
        <div className={s.content}>
          {mode === 'preview' ? (
            renderPreviewWrap()
          ) : mode === 'source' ? (
            renderCodeWrap()
          ) : hasPreview ? (
            <SplitPane
              ref={splitPaneRef}
              show={hasPreview}
              vertical={isVertical}
              horizontalRatio={
                getFrameworkPlatform(nativeFramework) === 'desktop'
                  ? DESKTOP_PREVIEW_RATIO
                  : undefined
              }
              collapsed={hasPreview && !showPreview}
              onCollapsedChange={(c) => {
                setShowPreview(!c);
                if (c && !showCode) setShowCode(true);
              }}
              firstCollapsed={hasPreview && !showCode}
              onFirstCollapsedChange={(c) => {
                setShowCode(!c);
                if (c && !showPreview) setShowPreview(true);
              }}
              first={renderCodeWrap()}
              second={renderPreviewWrap()}
            />
          ) : (
            renderCodeWrap()
          )}
        </div>
        <div className={s.footer}>
          <Space className={s['footer-breadcrumb']} spacing={2}>
            {mode !== 'preview' && (
              <Button
                theme="borderless"
                icon={
                  <IconList style={{ color: 'var(--semi-color-text-2)' }} />
                }
                type="tertiary"
                size="small"
                onClick={() => setShowFileTree(true)}
              />
            )}
            {/* The file-tree button keeps the corner it has always had; the
                mark sits with the breadcrumb, reading as its namespace. */}
            <span className={s['footer-mark']}>
              <PoweredByGo
                poweredBy={
                  typeof poweredBy === 'string'
                    ? resolveSiteUrl(poweredBy, withBase)
                    : poweredBy
                }
                t={t}
                getPopupContainer={getContainer}
              />
            </span>
            <Space spacing={2} style={{ overflow: 'hidden' }}>
              <Typography.Text
                size="small"
                type="tertiary"
                ellipsis={{ showTooltip: true }}
              >
                {name}
              </Typography.Text>
              {mode !== 'preview' && (
                <>
                  <IconChevronRightStroked
                    style={{
                      color: 'var(--semi-color-text-2)',
                      fontSize: '12px',
                    }}
                  />
                  <Typography.Text
                    size="small"
                    type="tertiary"
                    ellipsis={{ showTooltip: true }}
                  >
                    {currentFileName}
                  </Typography.Text>
                </>
              )}
            </Space>
          </Space>
          <div className={s['footer-info']}>
            <ExampleVersion
              version={version}
              getPopupContainer={getContainer}
            />
          </div>
          <Space spacing={7} className={s['footer-actions']}>
            {mode !== 'preview' && (
              <Button
                theme="borderless"
                icon={
                  <IconGithub style={{ color: 'var(--semi-color-text-2)' }} />
                }
                type="tertiary"
                size="small"
                onClick={() => {
                  window.open(
                    `${exampleGitBaseUrl}/${directory}/${currentFileName}`,
                    '_blank',
                  );
                }}
              />
            )}
            {hasPreview && mode === 'linked' && (
              <div
                className={s['panel-toggles']}
                role="group"
                aria-label={t('go.panels')}
              >
                <Button
                  className={s['panel-toggle']}
                  theme="borderless"
                  type="tertiary"
                  size="small"
                  aria-label={t(showCode ? 'go.code.hide' : 'go.code.show')}
                  aria-pressed={showCode}
                  icon={
                    <IconPanelToggle
                      side="start"
                      vertical={isVertical}
                      active={showCode}
                    />
                  }
                  onClick={() => {
                    setShowCode(!showCode);
                    if (showCode && !showPreview) setShowPreview(true);
                  }}
                />
                <Button
                  className={s['panel-toggle']}
                  theme="borderless"
                  type="tertiary"
                  size="small"
                  aria-label={t(
                    showPreview ? 'go.preview.hide' : 'go.preview.show',
                  )}
                  aria-pressed={showPreview}
                  icon={
                    <IconPanelToggle
                      side="end"
                      vertical={isVertical}
                      active={showPreview}
                    />
                  }
                  onClick={() => {
                    setShowPreview(!showPreview);
                    if (showPreview && !showCode) setShowCode(true);
                  }}
                />
              </div>
            )}
            {mode !== 'preview' &&
              fullscreenMode === 'all' &&
              hasWebPreview && (
                <Button
                  theme="borderless"
                  icon={
                    <IconOpenExternal
                      style={{ color: 'var(--semi-color-text-2)' }}
                    />
                  }
                  type="tertiary"
                  size="small"
                  title={t('go.ultra')}
                  aria-label={t('go.ultra')}
                  onClick={enterFrameless}
                />
              )}
            {mode !== 'preview' && (
              <Button
                theme="borderless"
                icon={
                  fullscreenMode !== 'off' ? (
                    <IconExitFullscreen
                      style={{ color: 'var(--semi-color-text-2)' }}
                    />
                  ) : (
                    <IconFullscreen
                      style={{ color: 'var(--semi-color-text-2)' }}
                    />
                  )
                }
                type="tertiary"
                size="small"
                onClick={() => {
                  if (fullscreenMode !== 'off') {
                    setFullscreenMode('off');
                    setShowCode(true);
                  } else {
                    splitPaneRef.current?.ensureSecondMinSize(320);
                    setFullscreenMode('all');
                  }
                }}
              />
            )}
            {rightFooter}
          </Space>
        </div>
        <SideSheet
          width={224}
          placement="left"
          visible={showFileTree}
          onCancel={() => setShowFileTree(false)}
          getPopupContainer={getContainer}
          closeIcon={null}
          closable={false}
          title={<Typography.Text>{t('go.files')}</Typography.Text>}
          headerStyle={{
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            padding: '12px 24px',
            fontSize: '16px',
            borderBottom: '1px solid var(--semi-color-border)',
          }}
          bodyStyle={{
            padding: '12px',
          }}
        >
          <FileTree
            onSelect={onFileSelect}
            entry={entry}
            treeData={treeData}
            doChangeExpand={doChangeExpand}
            selectedKeys={selectedKeys}
            expandedKeys={expandedKeys}
          />
        </SideSheet>
      </div>
    </div>
  );
}
