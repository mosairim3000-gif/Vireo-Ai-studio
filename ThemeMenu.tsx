import { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, Sparkles, Sun } from 'lucide-react';
import { ACCENTS, THEMES, useTheme } from '../lib/theme';

interface ThemeMenuProps {
  align?: 'left' | 'right';
  className?: string;
}

const THEME_ICONS = {
  light: Sun,
  dark: Moon,
  aurora: Sparkles,
};

export default function ThemeMenu({ align = 'right', className = '' }: ThemeMenuProps) {
  const { theme, accent, setTheme, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const Icon = THEME_ICONS[theme];

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`theme-menu ${className}`} ref={ref}>
      <button
        type="button"
        className="theme-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Change theme & accent"
      >
        <Icon size={16} strokeWidth={2} />
        <span className="theme-trigger-label">Theme</span>
        <span className="theme-trigger-dot" style={{ background: `linear-gradient(135deg, var(--accent), var(--accent-2))` }} />
      </button>

      {open && (
        <div className={`theme-pop theme-pop-${align}`} role="dialog" aria-label="Appearance settings">
          <div className="theme-pop-head">
            <span className="theme-pop-icon"><Palette size={15} /></span>
            <div>
              <strong>Make it yours</strong>
              <span>Theme &amp; accent — saved automatically</span>
            </div>
          </div>

          <div className="theme-section-label">Appearance</div>
          <div className="theme-options">
            {THEMES.map((item) => {
              const ThemeIcon = THEME_ICONS[item.id];
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`theme-option ${active ? 'is-active' : ''}`}
                  onClick={() => setTheme(item.id)}
                  aria-pressed={active}
                >
                  <span className={`theme-preview theme-preview-${item.id}`}>
                    <span className="tp-side" />
                    <span className="tp-card" />
                    <span className="tp-dot" />
                  </span>
                  <span className="theme-option-meta">
                    <span className="theme-option-name"><ThemeIcon size={13} />{item.label}</span>
                    <span className="theme-option-hint">{item.hint}</span>
                  </span>
                  {active && <Check size={14} className="theme-check" />}
                </button>
              );
            })}
          </div>

          <div className="theme-section-label">Accent color</div>
          <div className="accent-row">
            {ACCENTS.map((item) => {
              const active = accent === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`accent-swatch ${active ? 'is-active' : ''}`}
                  onClick={() => setAccent(item.id)}
                  aria-label={`${item.label} accent`}
                  aria-pressed={active}
                  title={item.label}
                  style={{ background: `linear-gradient(135deg, ${item.color}, ${item.color2})` }}
                >
                  {active && <Check size={14} color="#fff" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
          <div className="accent-name">{ACCENTS.find((a) => a.id === accent)?.label} accent</div>
        </div>
      )}
    </div>
  );
}
