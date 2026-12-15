import React from 'react';

/** Thin-line plan / elevation glyphs, one per residence type (replaces the Russian names). */
const GLYPHS = {
  // one open room, bed + table
  studio: (<>
    <rect x="5" y="8" width="30" height="24" />
    <rect x="9" y="12" width="12" height="8" /><path d="M9 15.5h4" />
    <circle cx="29" cy="26" r="2.4" />
  </>),
  // room with a half partition: sleeping nook + sofa
  junior: (<>
    <rect x="5" y="8" width="30" height="24" />
    <path d="M22 8v13" />
    <rect x="9" y="12" width="9" height="7" />
    <rect x="25" y="25" width="7" height="3.5" />
  </>),
  // two full rooms linked by a door
  suite: (<>
    <rect x="5" y="8" width="30" height="24" />
    <path d="M21 8v8M21 24v8M21 24a8 8 0 0 0-8-8" />
    <rect x="8.5" y="21" width="8" height="7" />
    <rect x="25" y="12" width="7" height="8" />
  </>),
  // stepped tower with a roof terrace
  penthouse: (<>
    <path d="M7 34V18h8v-7h12v7h6v16" />
    <path d="M3 34h34" />
    <path d="M18 15.5h6M11 24h2M11 29h2M20 24h2M20 29h2M28 24h2M28 29h2" />
    <circle cx="31" cy="8.5" r="2.2" />
  </>),
};

export default function ApartmentIcon({ id, size = 36, className = '' }) {
  const key = id.toLowerCase().startsWith('junior') ? 'junior' : id.toLowerCase();
  return (
    <svg className={`apt-icon ${className}`} width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor"
      strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {GLYPHS[key] || GLYPHS.studio}
    </svg>
  );
}
