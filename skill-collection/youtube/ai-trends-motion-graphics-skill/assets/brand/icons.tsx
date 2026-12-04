import React from "react";

// Lucide-style stroke icons (24x24 grid).
const paths: Record<string, React.ReactNode> = {
  face: (
    <>
      <circle cx="12" cy="8" r="4.2" />
      <path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="2.5" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" />
    </>
  ),
  motion: (
    <>
      <circle cx="13" cy="4" r="2" />
      <path d="M7 21l3-6 3 2v5M10 15l1.5-6 4 3 3 1M8.5 10l3-1" />
    </>
  ),
  sparkles: (
    <>
      <path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z" />
      <path d="M18.5 3v4M16.5 5h4M19 16v3M17.5 17.5h3" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5 10-11" />,
  dollar: (
    <>
      <path d="M12 2v20" />
      <path d="M17 6.5c-1-1.4-2.8-2-5-2-2.8 0-4.5 1.4-4.5 3.4 0 4.6 10 2.3 10 7.1 0 2.1-2 3.6-5 3.6-2.4 0-4.4-.8-5.5-2.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.5l3.5 2" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4.5" rx="1" />
      <path d="M5 12.5V21h14v-8.5M12 8v13" />
      <path d="M12 8C10.5 4 6.5 4 7 6.5 7.4 8 12 8 12 8zM12 8c1.5-4 5.5-4 5-1.5C16.6 8 12 8 12 8z" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V3h9l9 9-9 9z" />
      <circle cx="7.5" cy="7.5" r="1.6" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1" />
    </>
  ),
  arrowDown: <path d="M12 4v16M5.5 13.5L12 20l6.5-6.5" />,
  comment: <path d="M4 5h16v11H9l-5 4z" />,
  play: <path d="M7 4.5v15l12-7.5z" />,
  video: (
    <>
      <rect x="2.5" y="6" width="13" height="12" rx="2" />
      <path d="M15.5 10.5l6-3.5v10l-6-3.5" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.8" />
      <path d="M21 16l-5.5-5.5L5 20" />
    </>
  ),
  wand: (
    <>
      <path d="M4 20L16 8M14 6l4 4" />
      <path d="M18 2.5v3M16.5 4h3M8 3v2M7 4h2M20 12v2M19 13h2" />
    </>
  ),
  user: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="12" cy="10" r="3.2" />
      <path d="M6.5 19c1-2.8 3-4.2 5.5-4.2s4.5 1.4 5.5 4.2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5L22 20.5H2z" />
      <path d="M12 10v4.5M12 17.5v.5" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4.5" />
      <path d="M11.2 11.8L20 3M16.5 6.5l2.5 2.5M14 9l2 2" />
    </>
  ),
  folder: <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />,
  upload: <path d="M12 16V4M6.5 9.5L12 4l5.5 5.5M4 16v3.5h16V16" />,
  palette: (
    <>
      <path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.3-1.6-1.3-2.8 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1.2" />
      <circle cx="10.5" cy="7" r="1.2" />
      <circle cx="15" cy="7.5" r="1.2" />
    </>
  ),
  type: <path d="M5 6V4h14v2M12 4v16M9 20h6" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.5M3.5 12h.5M3.5 18h.5" />,
};

export const Icon: React.FC<{
  name: keyof typeof paths;
  size?: number;
  color?: string;
  stroke?: number;
  fill?: string;
}> = ({ name, size = 40, color = "#fff", stroke = 2.2, fill = "none" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {paths[name]}
  </svg>
);
