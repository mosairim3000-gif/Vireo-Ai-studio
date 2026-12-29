import type { ReactNode } from 'react';
import { ArrowLeft, House, LayoutTemplate, LogOut, Palette, Plug, Plus, Sparkles } from 'lucide-react';
import Logo from './Logo';
import ThemeMenu from './ThemeMenu';
import { initialsOf, useAuth } from '../lib/auth';

type ActiveNav = 'home' | 'templates' | 'brand' | 'apps';

interface StudioShellProps {
  active: ActiveNav;
  children: ReactNode;
  onOpenChat: () => void;
  onCreate?: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveNav; label: string; href: string; icon: typeof House }> = [
  { id: 'home', label: 'Home', href: '#/studio', icon: House },
  { id: 'templates', label: 'Templates', href: '#/templates', icon: LayoutTemplate },
  { id: 'brand', label: 'Brand kit', href: '#/brand', icon: Palette },
  { id: 'apps', label: 'Apps', href: '#/apps', icon: Plug },
];

const MOBILE_LABELS: Record<ActiveNav, string> = {
  home: 'Home',
  templates: 'Templates',
  brand: 'Brand',
  apps: 'Apps',
};

export default function StudioShell({ active, children, onOpenChat, onCreate }: StudioShellProps) {
  const { user, logout } = useAuth();
  const displayName = user?.name || 'Guest Creator';
  const subtitle = user?.guest ? 'Guest session' : user?.email || '';
  const initials = initialsOf(displayName);

  const signOut = async () => {
    await logout();
    // Land on a clean sign-in screen (no "next" redirect carried over from here).
    window.location.hash = '#/login';
  };

  return (
    <div className="studio-shell">
      <aside className="studio-sidebar">
        <div className="side-top">
          <Logo to="#/" />
        </div>

        {onCreate && (
          <button type="button" className="btn btn-primary side-create" onClick={onCreate}>
            <Plus size={18} strokeWidth={2.4} /> Create design
          </button>
        )}

        <nav className="side-nav" aria-label="Studio navigation">
          <span className="side-label">Workspace</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <a key={item.id} href={item.href} className={`side-link ${active === item.id ? 'is-active' : ''}`}>
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.label}</span>
              </a>
            );
          })}
          <button type="button" className="side-link" onClick={onOpenChat}>
            <Sparkles size={18} strokeWidth={1.9} />
            <span>Vireo AI</span>
            <span className="side-badge">AI</span>
          </button>
        </nav>

        <div className="side-spacer" />

        <div className="side-ai-card">
          <span className="side-ai-orb"><Sparkles size={17} /></span>
          <strong>Got a blank page?</strong>
          <p>Describe your idea and let Vireo AI design the first draft.</p>
          <button type="button" onClick={onOpenChat}>Ask Vireo AI <span>→</span></button>
        </div>

        <div className="side-user">
          <span className="avatar-initials side-user-avatar" aria-hidden="true">{initials}</span>
          <div className="side-user-meta">
            <strong title={displayName}>{displayName}</strong>
            <span title={subtitle}>{subtitle}</span>
          </div>
          <button
            type="button"
            className="side-logout"
            onClick={() => void signOut()}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>

        <a href="#/" className="side-back"><ArrowLeft size={15} /> Back to website</a>
      </aside>

      <div className="studio-mobile-top">
        <Logo to="#/" />
        <div className="studio-mobile-actions">
          {onCreate && (
            <button type="button" className="mobile-new-btn" onClick={onCreate} aria-label="Create design">
              <Plus size={18} />
            </button>
          )}
          <button
            type="button"
            className="mobile-icon-btn"
            onClick={() => void signOut()}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
          <ThemeMenu />
        </div>
      </div>

      <main className="studio-main">
        <div className="studio-topline">
          <span className="studio-crumb">
            <span className="studio-crumb-dot" /> Vireo Studio
          </span>
          <div className="studio-top-actions">
            <ThemeMenu />
          </div>
        </div>
        {children}
      </main>

      <nav className="studio-mobile-nav" aria-label="Mobile studio navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a key={item.id} href={item.href} className={`mobile-nav-item ${active === item.id ? 'is-active' : ''}`}>
              <Icon size={19} />
              <span>{MOBILE_LABELS[item.id]}</span>
            </a>
          );
        })}
        <button type="button" className="mobile-nav-item" onClick={onOpenChat}>
          <Sparkles size={19} />
          <span>AI</span>
        </button>
      </nav>
    </div>
  );
}
