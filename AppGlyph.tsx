import type { CSSProperties } from 'react';
import type { IntegrationApp } from '../data/integrations';

interface AppGlyphProps {
  app: Pick<IntegrationApp, 'glyph' | 'tile' | 'ink' | 'name'>;
  size?: number;
  className?: string;
}

const TILE_INK = '#16131C';

function Mark({ glyph }: { glyph: IntegrationApp['glyph'] }) {
  switch (glyph) {
    case 'drive':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M10.5 36.5 L37.5 36.5" stroke="#4285F4" strokeWidth="6.2" strokeLinecap="round" fill="none" />
          <path d="M24 11.5 L10.5 36.5" stroke="#FBBC04" strokeWidth="6.2" strokeLinecap="round" fill="none" />
          <path d="M24 11.5 L37.5 36.5" stroke="#34A853" strokeWidth="6.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'dropbox':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <g transform="translate(9.6 9.6) scale(1.2)" fill="#0061FF">
            <path d="M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z" />
          </g>
        </svg>
      );
    case 'onedrive':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <g transform="translate(9.2 9.2) scale(1.235)" fill="#0F6CBD">
            <path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
          </g>
        </svg>
      );
    case 'slack':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" strokeWidth="5" strokeLinecap="round">
          <path d="M18 8.5 V39.5" stroke="#36C5F0" />
          <path d="M8.5 18 H39.5" stroke="#2EB67D" />
          <path d="M30 8.5 V39.5" stroke="#ECB22E" />
          <path d="M8.5 30 H39.5" stroke="#E01E5A" />
        </svg>
      );
    case 'figma':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 9.5 H19.5 a4.5 4.5 0 0 0 0 9 H24 Z" fill="#F24E1E" />
          <path d="M24 9.5 H28.5 a4.5 4.5 0 0 1 0 9 H24 Z" fill="#FF7262" />
          <path d="M24 18.5 H19.5 a4.5 4.5 0 0 0 0 9 H24 Z" fill="#A259FF" />
          <circle cx="28.5" cy="23" r="4.5" fill="#1ABCFE" />
          <path d="M24 27.5 H19.5 a4.5 4.5 0 0 0 0 9 a4.5 4.5 0 0 0 4.5 -4.5 Z" fill="#0ACF83" />
        </svg>
      );
    case 'trello':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" fill="#fff">
          <rect x="13.5" y="12" width="8.5" height="24" rx="2.4" />
          <rect x="26" y="12" width="8.5" height="15" rx="2.4" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#fff">
          <rect x="11.5" y="11.5" width="25" height="25" rx="8" strokeWidth="3" />
          <circle cx="24" cy="24" r="5.8" strokeWidth="3" />
          <circle cx="32.2" cy="15.8" r="1.9" fill="#fff" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <g transform="translate(9.6 9.6) scale(1.2)" fill="#fff">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
          </g>
        </svg>
      );
    case 'hubspot':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round">
          <circle cx="23" cy="28" r="7" />
          <path d="M23 21V12" />
          <path d="M30.2 24.6l6.4-3.8" />
          <path d="M15.8 24.6l-6.4-3.8" />
          <circle cx="23" cy="9.5" r="3" fill="#fff" stroke="none" />
          <circle cx="39" cy="19.5" r="3" fill="#fff" stroke="none" />
          <circle cx="7" cy="19.5" r="3" fill="#fff" stroke="none" />
        </svg>
      );
    default:
      return null;
  }
}

function letterFor(glyph: IntegrationApp['glyph']): { text: string; style: CSSProperties } | null {
  switch (glyph) {
    case 'notion':
      return { text: 'N', style: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700, fontSize: '0.56em', lineHeight: 1 } };
    case 'linkedin':
      return { text: 'in', style: { fontWeight: 800, fontSize: '0.44em', letterSpacing: '-0.03em', lineHeight: 1 } };
    case 'facebook':
      return { text: 'f', style: { fontWeight: 800, fontSize: '0.64em', lineHeight: 1, paddingTop: '0.1em', fontFamily: 'Arial, Helvetica, sans-serif' } };
    case 'mailchimp':
      return { text: 'M', style: { fontWeight: 800, fontSize: '0.5em', lineHeight: 1, letterSpacing: '-0.04em' } };
    default:
      return null;
  }
}

/**
 * Brand-style tile for an app connection. Marks are drawn inline so they
 * inherit the page's theme and never depend on a remote icon CDN.
 */
export default function AppGlyph({ app, size = 44, className = '' }: AppGlyphProps) {
  const letter = letterFor(app.glyph);
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: Math.max(8, Math.round(size * 0.27)),
    background: app.tile,
    color: app.ink || '#fff',
    fontSize: size,
  };
  return (
    <span className={`app-glyph ${letter ? 'has-letter' : ''} ${className}`} style={style} aria-hidden="true">
      {letter ? <span className="app-glyph-letter" style={letter.style}>{letter.text}</span> : <Mark glyph={app.glyph} />}
    </span>
  );
}

export const GLYPH_TILE_BORDER = TILE_INK;
