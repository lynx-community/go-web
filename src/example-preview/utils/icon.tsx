import type { SVGProps } from 'react';

import {
  DEFAULT_FOLDER,
  DEFAULT_FOLDER_OPENED,
  getIconForFile,
} from 'vscode-icons-js';

export function CarbonDocumentBlank(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      focusable="false"
      width="1em"
      height="1em"
      viewBox="0 0 32 32"
      {...props}
    >
      <path
        d="M25.7 9.3l-7-7A.908.908 0 0 0 18 2H8a2.006 2.006 0 0 0-2 2v24a2.006 2.006 0 0 0 2 2h16a2.006 2.006 0 0 0 2-2V10a.908.908 0 0 0-.3-.7zM18 4.4l5.6 5.6H18zM24 28H8V4h8v6a2.006 2.006 0 0 0 2 2h6z"
        fill="currentColor"
      />
    </svg>
  );
}
export function IconGithub(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      {...props}
    >
      <path
        fill="currentColor"
        d="M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
      />
    </svg>
  );
}

export function IconFullscreen(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      {...props}
    >
      <path
        fill="currentColor"
        d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"
      />
    </svg>
  );
}

type IconPanelToggleProps = SVGProps<SVGSVGElement> & {
  side: 'start' | 'end';
  vertical: boolean;
  active: boolean;
};

/*
 * Microsoft Codicons, by Microsoft Corporation and contributors.
 * https://github.com/microsoft/vscode-codicons
 *
 * Icons: layout-sidebar-left, layout-sidebar-left-off,
 * layout-sidebar-right, layout-sidebar-right-off.
 * Source: https://github.com/microsoft/vscode-codicons/tree/cb0b06467280994329327722bc71dcd5ffda27e5/src/icons
 *
 * Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0):
 * https://creativecommons.org/licenses/by/4.0/
 * The artwork retains this license independently of the package's Apache-2.0.
 *
 * Modifications: React wrapping, relative sizing, and rotation for vertical
 * pane layouts. The original SVG path geometry is unchanged.
 */
const panelIconPaths = {
  start: {
    on: 'M12.5 1C13.881 1 15 2.119 15 3.5V12.5C15 13.881 13.881 15 12.5 15H3.5C2.119 15 1 13.881 1 12.5V3.5C1 2.119 2.119 1 3.5 1H12.5ZM12.5 14C13.328 14 14 13.328 14 12.5V3.5C14 2.672 13.328 2 12.5 2H7V14H12.5Z',
    off: 'M1 3.5V12.5C1 13.879 2.122 15 3.5 15H12.5C13.878 15 15 13.879 15 12.5V3.5C15 2.122 13.878 1 12.5 1H3.5C2.122 1 1 2.122 1 3.5ZM12.5 14H7V2H12.5C13.327 2 14 2.673 14 3.5V12.5C14 13.327 13.327 14 12.5 14ZM2 3.5C2 2.673 2.673 2 3.5 2H6V14H3.5C2.673 14 2 13.327 2 12.5V3.5Z',
  },
  end: {
    on: 'M12.5 1C13.881 1 15 2.119 15 3.5V12.5C15 13.881 13.881 15 12.5 15H3.5C2.119 15 1 13.881 1 12.5V3.5C1 2.119 2.119 1 3.5 1H12.5ZM9 14V2H3.5C2.672 2 2 2.672 2 3.5V12.5C2 13.328 2.672 14 3.5 14H9Z',
    off: 'M12.5 1H3.5C2.122 1 1 2.122 1 3.5V12.5C1 13.879 2.122 15 3.5 15H12.5C13.878 15 15 13.879 15 12.5V3.5C15 2.122 13.878 1 12.5 1ZM2 12.5V3.5C2 2.673 2.673 2 3.5 2H9V14H3.5C2.673 14 2 13.327 2 12.5ZM14 12.5C14 13.327 13.327 14 12.5 14H10V2H12.5C13.327 2 14 2.673 14 3.5V12.5Z',
  },
};

/** Official sidebar pairs; rotating maps left/right to top/bottom panes. */
export function IconPanelToggle({
  side,
  vertical,
  active,
  ...props
}: IconPanelToggleProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path
        d={panelIconPaths[side][active ? 'on' : 'off']}
        fill="currentColor"
        transform={vertical ? 'rotate(90 8 8)' : undefined}
      />
    </svg>
  );
}

/**
 * Header refresh control. Material refresh ink is optically larger than the
 * neighboring corner-bracket icons, so scale ~0.85 around center to match.
 */
export function IconRefresh(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      {...props}
    >
      <g transform="translate(12 12) scale(0.85) translate(-12 -12)">
        <path
          fill="currentColor"
          d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"
        />
      </g>
    </svg>
  );
}

export function IconExitFullscreen(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      {...props}
    >
      <path
        fill="currentColor"
        d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"
      />
    </svg>
  );
}

/** Open frameless / external viewport — arrow out of a frame */
export function IconOpenExternal(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      {...props}
    >
      <path
        fill="currentColor"
        d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7zM5 5v14h14v-7h-2v5H7V7h5V5H5z"
      />
    </svg>
  );
}

export function IconCopyLink(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 15 15"
      fill="none"
      {...props}
    >
      <path
        d="M3.61133 2.98688V2.10598C3.61133 1.60735 4.01554 1.20312 4.51419 1.20312H12.3389C12.8376 1.20312 13.2418 1.60735 13.2418 2.10598V9.93074C13.2418 10.4294 12.8376 10.8336 12.3389 10.8336H11.4413"
        stroke="currentColor"
        strokeWidth="1.20381"
      />
      <path
        d="M10.5336 3.00977H2.10696C1.60832 3.00977 1.2041 3.41399 1.2041 3.91262V12.3393C1.2041 12.8379 1.60832 13.2421 2.10696 13.2421H10.5336C11.0323 13.2421 11.4365 12.8379 11.4365 12.3393V3.91262C11.4365 3.41399 11.0323 3.00977 10.5336 3.00977Z"
        stroke="currentColor"
        strokeWidth="1.20381"
        strokeLinejoin="round"
      />
      <path
        d="M5.54932 6.95418L7.14211 5.29608C7.57897 4.85919 8.29692 4.86882 8.74567 5.31757C9.19442 5.76632 9.20405 6.48427 8.76716 6.92114L8.19231 7.5299"
        stroke="currentColor"
        strokeWidth="1.20381"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.05278 8.65039C3.89921 8.80397 3.58164 9.11064 3.58164 9.11064C3.14475 9.5475 3.13289 10.3262 3.58164 10.7749C4.03039 11.2237 4.74831 11.2333 5.18521 10.7964L6.73939 9.38544"
        stroke="currentColor"
        strokeWidth="1.20381"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.61639 8.52544C5.40795 8.317 5.29425 8.05048 5.27604 7.781C5.25504 7.47036 5.36094 7.15581 5.5949 6.92188"
        stroke="currentColor"
        strokeWidth="1.20381"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.71777 7.7832C7.16652 8.23195 7.17615 8.94991 6.73926 9.38677"
        stroke="currentColor"
        strokeWidth="1.20381"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const iconsBaseUrl =
  'https://lf-lynx.tiktok-cdns.com/obj/lynx-artifacts-oss-sg/lynx-website/vscode-icons';

export function getFolderIcon(isExpanded: boolean) {
  const name = isExpanded ? DEFAULT_FOLDER_OPENED : DEFAULT_FOLDER;
  const link = `${iconsBaseUrl}/${name}`;
  return (props: any) => (
    <img width="18px" height="18px" {...props} src={link} alt="" />
  );
}

export function getFileIcon(filename: string) {
  const iconPath = getIconForFile(filename);
  if (iconPath) {
    const link = `${iconsBaseUrl}/${iconPath}`;
    return (props: any) => (
      <img width="18px" height="18px" {...props} src={link} alt="" />
    );
  }

  return CarbonDocumentBlank;
}
