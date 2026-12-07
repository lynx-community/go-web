import type React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import type { GoConfig } from './config-types';
import { useIsClient } from './example-preview/hooks/use-is-client';

// Preserve existing imports while the contracts live in UI-independent modules.
export type { GoConfig, PreviewTab, WebLoadingScreen } from './config-types';
export type { GoI18nKey, GoI18nCatalog, GoI18nOverrides } from './i18n';
export {
  BUILTIN_I18N,
  DEFAULT_I18N,
  GO_I18N_EN,
  GO_I18N_ZH,
  translateGoI18n,
} from './i18n';

/** Default CodeBlock — plain <pre><code> with no syntax highlighting. */
const DefaultCodeBlock = ({
  code,
  onRendered,
}: {
  code: string;
  lang: string;
  onRendered?: () => void;
  shikiOptions?: Record<string, unknown>;
}) => {
  useEffect(() => {
    onRendered?.();
  }, [code, onRendered]);
  return (
    <pre>
      <code>{code}</code>
    </pre>
  );
};

/** Default NoSSR — renders children only in browser. */
const DefaultNoSSR = ({ children }: { children: React.ReactNode }) => {
  const isClient = useIsClient();
  return isClient ? <>{children}</> : null;
};

/** Default useDark — tracks prefers-color-scheme media query. */
function defaultUseDark(): boolean {
  const [dark, setDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return dark;
}

const defaultConfig: GoConfig = {
  exampleBasePath: '/lynx-examples',
};

const GoConfigContext = createContext<GoConfig>(defaultConfig);

export function GoConfigProvider({
  config,
  children,
}: {
  config: GoConfig;
  children: React.ReactNode;
}) {
  return (
    <GoConfigContext.Provider value={config}>
      {children}
    </GoConfigContext.Provider>
  );
}

export function useGoConfig(): GoConfig {
  return useContext(GoConfigContext);
}

// Re-export defaults for use in components
export { DefaultCodeBlock, DefaultNoSSR, defaultUseDark };
