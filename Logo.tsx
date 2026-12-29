import type { MouseEvent } from 'react';

interface LogoProps {
  to?: string;
  compact?: boolean;
  className?: string;
  onClick?: () => void;
}

export default function Logo({ to = '#/', compact = false, className = '', onClick }: LogoProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      // Allow parent to intercept navigation if it wants to.
      event.preventDefault();
      onClick();
    }
  };
  return (
    <a href={to} className={`brand ${className}`} onClick={handleClick} aria-label="Vireo home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="100%" height="100%">
          <path d="M7.5 8.5 L16 23.5 L24.5 8.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="25" cy="7.5" r="2.4" fill="#D7FF5F" />
        </svg>
      </span>
      {!compact && (
        <span className="brand-word">
          vireo<span className="brand-dot">.</span>
        </span>
      )}
    </a>
  );
}
