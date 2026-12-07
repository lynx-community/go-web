import { useEffect, useMemo, useRef, useState } from 'react';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { useGoConfig } from '../config';
import { ExampleContent } from './components/example-content';
import { AppIframePreview } from './components/app-iframe-preview';
import { UltraLynxView } from './components/ultra-lynx-view';
import { isAssetFileType } from './utils/example-data';
import { resolveSiteUrl } from './utils/site-url';
import type { ExampleMetadata, ExamplePreviewProps } from './types';

const DefaultErrorWrap = ({
  example,
  exampleBaseUrl,
}: {
  example: string;
  exampleBaseUrl: string;
}) => {
  return (
    <div
      style={{
        padding: '16px',
        border: '1px solid #e74c3c',
        borderRadius: '8px',
        background: '#fdf0ef',
      }}
    >
      <strong>Error Loading Example Data</strong>
      <p>
        Error loading Example data for example: <code>{example}</code>
        <br />
        Please check if the file <code>example-metadata.json</code> exists in{' '}
        <code>
          {exampleBaseUrl}/{example}
        </code>{' '}
        .
      </p>
    </div>
  );
};

/**
 * Resolve an example asset to an absolute URL.
 *
 * `base` may be a path (`'/lynx-examples'`) or a full URL on another origin
 * (`'https://go.lynxjs.org/lynx-examples'`), so the origin is taken from the
 * base rather than from the page.
 *
 * A leading `/` means the file has a site-root public URL instead of living
 * inside the example-data folder. Complete Web applications use this to expose
 * a stable, shareable `/<example>/index.html` entry.
 */
function resolveExampleUrl(
  base: string,
  example: string,
  file: string,
  withBase?: (path: string) => string,
): string {
  // Determine the asset's origin; relative bases use the current page.
  const baseUrl = new URL(base, window.location.href);
  if (file.startsWith('/')) {
    const siteFile =
      baseUrl.origin === window.location.origin
        ? resolveSiteUrl(file, withBase)
        : file;
    return new URL(siteFile, baseUrl).href;
  }
  const dir = baseUrl.pathname.replace(/\/$/, '');
  return new URL(`${dir}/${example}/${file}`, baseUrl).href;
}

export const ExamplePreview = (props: ExamplePreviewProps) => {
  const {
    exampleBasePath,
    ErrorComponent,
    SSGComponent,
    defaultTab: configDefaultTab,
    webLoadingScreen: configWebLoadingScreen,
    withBase,
  } = useGoConfig();
  const EXAMPLE_BASE_URL = resolveSiteUrl(exampleBasePath, withBase);

  if (import.meta.env.SSG_MD && SSGComponent) {
    return <SSGComponent {...props} />;
  }

  const {
    example,
    defaultFile = 'package.json',
    defaultEntryFile,
    defaultEntryName,
    highlight,
    img,
    entry,
    schema,
    rightFooter,
    qrcodeNote,
    schemaOptions,
    langAlias,
    defaultTab: propsDefaultTab,
    webLoadingScreen: propsWebLoadingScreen,
    mode = 'linked',
    autoGesture,
    webPreviewMode = 'responsive',
    webPreview = true,
    designWidth = 375,
    designHeight = 812,
    fitThresholdScale = 1.0,
    fitMinScale = 0.5,
    fit = 'cover',
    deepLinkUrl,
    nativeFramework: nativeFrameworkProp,
    _forceMobile,
  } = props;

  // Instance prop wins over provider config. Leave unset so ExampleContent can
  // auto-pick `'preview'` when defaulting to Web with a preview image.
  const defaultTab = propsDefaultTab ?? configDefaultTab;
  const webLoadingScreen = propsWebLoadingScreen ?? configWebLoadingScreen;
  // When web preview is disabled, ignore an explicit 'web' defaultTab so we
  // don't leave the UI stuck on a tab that cannot resolve.
  const resolvedDefaultTab =
    webPreview === false && defaultTab === 'web' ? undefined : defaultTab;

  const [currentName, setCurrentName] = useState(defaultFile);
  const [currentFile, setCurrentFile] = useState('');
  const [isAssetFile, setIsAssetFile] = useState(isAssetFileType(defaultFile));
  const [currentEntry, setCurrentEntry] = useState('');

  const [defaultWebPreviewFile, setDefaultWebPreviewFile] = useState('');
  const [defaultWebPreviewHost, setDefaultWebPreviewHost] = useState(false);
  const [initState, setInitState] = useState(false);
  const storeRef = useRef<Record<string, string>>({});
  const highlightData = useMemo(() => {
    return typeof highlight === 'string'
      ? { [defaultFile]: highlight }
      : highlight || {};
  }, [highlight, defaultFile]);

  const { error, data: exampleData } = useSWR<ExampleMetadata>(
    `${EXAMPLE_BASE_URL}/${example}/example-metadata.json`,

    async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(response.status.toString());
      }
      return await response.json();
    },
    { revalidateOnFocus: false },
  );

  const { trigger } = useSWRMutation(
    `${EXAMPLE_BASE_URL}/${example}/${currentName}`,
    async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(response.status.toString());
      }
      const text = await response.text();
      return text;
    },
  );
  const updateCurrentName = (v: string) => {
    setCurrentName(v);
    setIsAssetFile(isAssetFileType(v));
  };
  useEffect(() => {
    if (mode === 'preview' || mode === 'ultra') return;
    if (isAssetFile) {
      setCurrentFile(`${EXAMPLE_BASE_URL}/${example}/${currentName}`);
    } else {
      if (storeRef.current[currentName]) {
        setCurrentFile(storeRef.current[currentName]);
      } else {
        trigger().then((res) => {
          setCurrentFile(res);
          storeRef.current[currentName] = res;
        });
      }
    }
  }, [currentName, isAssetFile, mode]);

  const currentEntryFileUrl = useMemo(() => {
    const file = exampleData?.templateFiles?.find(
      (file) => file.name === currentEntry,
    );
    if (file) {
      const url = resolveExampleUrl(
        EXAMPLE_BASE_URL,
        example,
        file.file,
        withBase,
      );
      if (schema) {
        const schemaUrl = schema.replace('{{{url}}}', url);
        return schemaUrl;
      }
      return url;
    }
    return '';
  }, [exampleData, currentEntry, schema, EXAMPLE_BASE_URL, example, withBase]);

  useEffect(() => {
    if (exampleData?.templateFiles && exampleData?.templateFiles.length > 0) {
      let tmpEntry;
      // if defaultEntryFile is provided, use it, if not, use defaultEntryName, if not, use the first file
      if (defaultEntryFile) {
        const entry =
          exampleData?.templateFiles.find(
            (file) => file.file === defaultEntryFile,
          ) ||
          exampleData?.templateFiles.find((file) =>
            file.file.startsWith(defaultEntryFile),
          );
        if (entry) {
          tmpEntry = entry;
        }
      } else if (defaultEntryName) {
        const entry = exampleData?.templateFiles.find(
          (file) => file.name === defaultEntryName,
        );
        if (entry) {
          tmpEntry = entry;
        }
      } else {
        tmpEntry = exampleData?.templateFiles[0];
      }
      if (tmpEntry) {
        const webPreviewFile = tmpEntry.webHostFile || tmpEntry.webFile;
        if (webPreviewFile && webPreview !== false) {
          setDefaultWebPreviewFile(
            resolveExampleUrl(
              EXAMPLE_BASE_URL,
              example,
              webPreviewFile,
              withBase,
            ),
          );
          setDefaultWebPreviewHost(Boolean(tmpEntry.webHostFile));
        } else {
          setDefaultWebPreviewFile('');
          setDefaultWebPreviewHost(false);
        }
        setCurrentEntry(tmpEntry.name);
      } else {
        console.warn(
          'defaultEntryFile or defaultEntryName params error, please check!',
        );
      }
      setInitState(true);
    }
  }, [
    exampleData,
    defaultEntryFile,
    defaultEntryName,
    webPreview,
    EXAMPLE_BASE_URL,
    example,
    withBase,
  ]);

  if (error) {
    const ErrorComp = ErrorComponent || DefaultErrorWrap;
    return <ErrorComp example={example} exampleBaseUrl={EXAMPLE_BASE_URL} />;
  }

  // Ultra: Go is only a chromeless full-viewport <lynx-view>.
  if (mode === 'ultra') {
    if (initState && !defaultWebPreviewFile) {
      const ErrorComp = ErrorComponent || DefaultErrorWrap;
      return <ErrorComp example={example} exampleBaseUrl={EXAMPLE_BASE_URL} />;
    }
    if (!defaultWebPreviewFile) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#000',
            zIndex: 99999,
          }}
        />
      );
    }
    return defaultWebPreviewHost ? (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: '#000',
          zIndex: 99999,
        }}
      >
        <AppIframePreview show src={defaultWebPreviewFile} />
      </div>
    ) : (
      <UltraLynxView
        src={defaultWebPreviewFile}
        autoGesture={autoGesture}
        webPreviewMode={webPreviewMode}
        designWidth={designWidth}
        designHeight={designHeight}
        fitThresholdScale={fitThresholdScale}
        fitMinScale={fitMinScale}
        fit={fit}
      />
    );
  }

  return (
    <ExampleContent
      name={example}
      directory={exampleData?.name}
      isAssetFile={isAssetFile}
      updateCurrentName={updateCurrentName}
      currentFile={currentFile}
      currentFileName={currentName}
      fileNames={exampleData?.files || []}
      previewImage={
        (img ? resolveSiteUrl(img, withBase) : '') ||
        (exampleData?.previewImage
          ? `${EXAMPLE_BASE_URL}/${example}/${exampleData?.previewImage}`
          : '')
      }
      langAlias={langAlias}
      currentEntryFileUrl={currentEntryFileUrl}
      currentEntry={currentEntry}
      setCurrentEntry={setCurrentEntry}
      entryFiles={exampleData?.templateFiles}
      highlight={highlightData[currentName]}
      entry={entry}
      defaultWebPreviewFile={defaultWebPreviewFile}
      defaultWebPreviewHost={defaultWebPreviewHost}
      initState={initState}
      version={exampleData?.version}
      rightFooter={rightFooter}
      qrcodeNote={qrcodeNote}
      schemaOptions={schema ? undefined : schemaOptions}
      exampleGitBaseUrl={exampleData?.exampleGitBaseUrl}
      defaultTab={resolvedDefaultTab}
      webLoadingScreen={webLoadingScreen}
      mode={mode}
      autoGesture={autoGesture}
      webPreviewMode={webPreviewMode}
      designWidth={designWidth}
      designHeight={designHeight}
      fitThresholdScale={fitThresholdScale}
      fitMinScale={fitMinScale}
      fit={fit}
      deepLinkUrl={deepLinkUrl}
      nativeFramework={nativeFrameworkProp ?? exampleData?.nativeFramework}
      _forceMobile={_forceMobile}
    />
  );
};
