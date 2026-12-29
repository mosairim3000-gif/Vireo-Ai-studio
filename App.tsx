import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import TemplatesPage from './pages/TemplatesPage';
import BrandPage from './pages/BrandPage';
import AppsPage from './pages/AppsPage';
import LoginPage from './pages/LoginPage';
import Editor from './pages/Editor';
import AIChat from './components/AIChat';
import Logo from './components/Logo';
import { DEFAULT_BRAND_KIT } from './data/library';
import { createBlankDesign, createDesignFromTemplate, getTemplate, seedDesigns } from './data/templates';
import { duplicateDesign } from './lib/factories';
import { useAuth } from './lib/auth';
import type { AiChatContext } from './lib/ai';
import type { AiAction, BrandKit, Design, ToastItem, ToastKind } from './types';
import { uid } from './lib/utils';

/* ------------------------------------------------------------------ */
/*  Routing (hash based, zero dependencies)                            */
/* ------------------------------------------------------------------ */

type Route =
  | { name: 'landing' }
  | { name: 'login'; mode: 'signin' | 'signup'; next: string | null }
  | { name: 'studio' }
  | { name: 'templates' }
  | { name: 'brand' }
  | { name: 'apps' }
  | { name: 'editor'; id: string };

function readRoute(): Route {
  const rawAll = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart = ''] = rawAll.split('?');
  const raw = pathPart.replace(/\/+$/, '');
  if (raw.startsWith('editor/')) {
    const id = decodeURIComponent(raw.slice('editor/'.length));
    return id ? { name: 'editor', id } : { name: 'studio' };
  }
  if (raw === 'studio') return { name: 'studio' };
  if (raw === 'templates') return { name: 'templates' };
  if (raw === 'brand') return { name: 'brand' };
  if (raw === 'apps') return { name: 'apps' };
  if (raw === 'login' || raw === 'signup') {
    const next = new URLSearchParams(queryPart).get('next');
    return { name: 'login', mode: raw === 'signup' ? 'signup' : 'signin', next };
  }
  return { name: 'landing' };
}

/** Routes that need an account (real or guest) before they can render. */
const PROTECTED_ROUTES: ReadonlySet<Route['name']> = new Set(['studio', 'templates', 'brand', 'apps', 'editor']);

function isProtectedRoute(route: Route): boolean {
  return PROTECTED_ROUTES.has(route.name);
}

function routeToPath(route: Route): string {
  if (route.name === 'editor') return `/editor/${encodeURIComponent(route.id)}`;
  if (route.name === 'login') return '/login';
  if (route.name === 'landing') return '/';
  return `/${route.name}`;
}

/** Only allow same-app, non-auth destinations as a post-login redirect. */
function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/studio';
  if (next === '/login' || next === '/signup' || next.startsWith('/login?') || next.startsWith('/signup?')) return '/studio';
  return next;
}

function AppSplash({ label = 'Getting your studio ready…' }: { label?: string }) {
  return (
    <div className="app-splash" role="status" aria-live="polite">
      <Logo to="#/" />
      <span className="app-splash-loader" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Persistence helpers                                                */
/* ------------------------------------------------------------------ */

const DESIGNS_KEY = 'vireo:designs:v1';
const BRAND_KEY = 'vireo:brand:v1';

function loadDesigns(): Design[] {
  try {
    const raw = localStorage.getItem(DESIGNS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (d): d is Design =>
            Boolean(d) &&
            typeof d.id === 'string' &&
            typeof d.title === 'string' &&
            typeof d.width === 'number' &&
            typeof d.height === 'number' &&
            Array.isArray(d.pages) &&
            d.pages.length > 0,
        );
      }
    }
  } catch {
    /* corrupted or unavailable storage — fall back to fresh seeds */
  }
  return seedDesigns();
}

function loadBrandKit(): BrandKit {
  try {
    const raw = localStorage.getItem(BRAND_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BrandKit>;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.colors) && parsed.colors.length >= 2) {
        return {
          name: typeof parsed.name === 'string' ? parsed.name : DEFAULT_BRAND_KIT.name,
          colors: parsed.colors
            .filter((c) => c && typeof c.hex === 'string')
            .map((c) => ({ name: String(c.name || 'Color'), hex: c.hex })),
          headingFont: typeof parsed.headingFont === 'string' ? parsed.headingFont : DEFAULT_BRAND_KIT.headingFont,
          bodyFont: typeof parsed.bodyFont === 'string' ? parsed.bodyFont : DEFAULT_BRAND_KIT.bodyFont,
        };
      }
    }
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_BRAND_KIT, colors: DEFAULT_BRAND_KIT.colors.map((c) => ({ ...c })) };
}

const TOAST_ICONS = {
  success: CheckCircle2,
  info: Info,
  error: AlertCircle,
};

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const { user, initializing } = useAuth();
  const [route, setRoute] = useState<Route>(() => readRoute());
  const [designs, setDesigns] = useState<Design[]>(() => loadDesigns());
  const [brandKit, setBrandKit] = useState<BrandKit>(() => loadBrandKit());
  const [chatOpen, setChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState<AiChatContext>({ mode: 'general' });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Map<string, number>>(new Map());
  const editorActionRef = useRef<((action: AiAction) => Promise<string>) | null>(null);
  const storageWarnedRef = useRef(false);

  /* ----------------------------- toasts --------------------------- */

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = toastTimers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
  }, []);

  const notify = useCallback(
    (message: string, kind: ToastKind = 'success') => {
      const id = uid('toast');
      setToasts((prev) => [...prev.slice(-2), { id, message, kind }]);
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        toastTimers.current.delete(id);
      }, 4400);
      toastTimers.current.set(id, timer);
    },
    [],
  );

  useEffect(
    () => () => {
      toastTimers.current.forEach((timer) => window.clearTimeout(timer));
      toastTimers.current.clear();
    },
    [],
  );

  /* ----------------------------- routing -------------------------- */

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      setChatContext({ mode: 'general' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!window.location.hash) window.location.replace('#/');
  }, []);

  const navigate = useCallback((path: string) => {
    const target = `#${path}`;
    if (window.location.hash === target) {
      setRoute(readRoute());
    } else {
      window.location.hash = target;
    }
  }, []);

  // Auth gate: send signed-out visitors to the login page (remembering where
  // they were headed) and bounce signed-in users away from login/signup.
  useEffect(() => {
    if (initializing) return;
    if (!user) {
      if (isProtectedRoute(route)) {
        const next = routeToPath(route);
        navigate(next === '/studio' ? '/login' : `/login?next=${encodeURIComponent(next)}`);
      }
      return;
    }
    if (route.name === 'login') {
      navigate(safeNextPath(route.next));
    }
  }, [initializing, user, route, navigate]);

  useEffect(() => {
    const isEditor = route.name === 'editor';
    document.body.classList.toggle('is-editor-route', isEditor);
    if (!isEditor) window.scrollTo(0, 0);
    return () => {
      document.body.classList.remove('is-editor-route');
    };
  }, [route]);

  // If an editor URL points to a design that no longer exists, go home to the studio.
  useEffect(() => {
    if (!user) return;
    if (route.name === 'editor' && !designs.some((d) => d.id === route.id)) {
      navigate('/studio');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, designs, user]);

  // Close the chat drawer whenever the main route changes (context no longer applies).
  useEffect(() => {
    setChatOpen(false);
  }, [route.name]);

  /* ----------------------------- persistence ---------------------- */

  useEffect(() => {
    try {
      localStorage.setItem(DESIGNS_KEY, JSON.stringify(designs));
      storageWarnedRef.current = false;
    } catch {
      if (!storageWarnedRef.current) {
        storageWarnedRef.current = true;
        notify('Browser storage is full. Export important designs to keep them safe, and remove unused ones.', 'error');
      }
    }
  }, [designs, notify]);

  useEffect(() => {
    try {
      localStorage.setItem(BRAND_KEY, JSON.stringify(brandKit));
    } catch {
      /* ignore */
    }
  }, [brandKit]);

  /* ----------------------------- design actions ------------------- */

  const openDesign = useCallback((id: string) => navigate(`/editor/${encodeURIComponent(id)}`), [navigate]);

  const createDesign = useCallback(
    (payload: { title: string; width: number; height: number; category: string }) => {
      const design = createBlankDesign(payload.title, payload.width, payload.height, payload.category);
      setDesigns((prev) => [design, ...prev]);
      navigate(`/editor/${encodeURIComponent(design.id)}`);
      notify('Blank canvas ready — go make something great.', 'success');
    },
    [navigate, notify],
  );

  const useTemplate = useCallback(
    (templateId: string) => {
      const tpl = getTemplate(templateId);
      if (!tpl) {
        notify('That template could not be found.', 'error');
        return;
      }
      const design = createDesignFromTemplate(tpl);
      setDesigns((prev) => [design, ...prev]);
      navigate(`/editor/${encodeURIComponent(design.id)}`);
      notify(`“${tpl.title}” opened in the editor — everything is editable.`, 'success');
    },
    [navigate, notify],
  );

  const openGenerated = useCallback(
    (design: Design, source: 'ai' | 'local', notice?: string) => {
      setDesigns((prev) => [design, ...prev]);
      navigate(`/editor/${encodeURIComponent(design.id)}`);
      if (source === 'local') {
        notify(notice || 'Vireo AI was busy, so a local draft was created for you.', 'info');
      } else {
        notify('Your design is ready — every layer is editable.', 'success');
      }
    },
    [navigate, notify],
  );

  const duplicateDesignById = useCallback((id: string) => {
    setDesigns((prev) => {
      const source = prev.find((d) => d.id === id);
      if (!source) return prev;
      return [duplicateDesign(source), ...prev];
    });
  }, []);

  const deleteDesignById = useCallback((id: string) => {
    setDesigns((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const saveDesign = useCallback((next: Design) => {
    setDesigns((prev) => {
      if (!prev.some((d) => d.id === next.id)) return [next, ...prev];
      return prev.map((d) => (d.id === next.id ? next : d));
    });
  }, []);

  /* ----------------------------- AI chat bridge -------------------- */

  const bindActionHandler = useCallback((handler: ((action: AiAction) => Promise<string>) | null) => {
    editorActionRef.current = handler;
  }, []);

  const handleAiAction = useCallback(async (action: AiAction): Promise<string> => {
    const handler = editorActionRef.current;
    if (!handler) throw new Error('Open a design in the editor first');
    return handler(action);
  }, []);

  const changeContext = useCallback((ctx: AiChatContext) => {
    setChatContext(ctx);
  }, []);

  const openChat = useCallback(() => setChatOpen(true), []);
  const closeChat = useCallback(() => setChatOpen(false), []);

  const contextForChat: AiChatContext = useMemo(() => {
    if (route.name === 'editor' && chatContext.mode === 'design') return chatContext;
    return { mode: 'general', brandKit };
  }, [route.name, chatContext, brandKit]);

  /* ----------------------------- render --------------------------- */

  let view: ReactNode = null;

  if (initializing) {
    view = <AppSplash />;
  } else if (route.name === 'landing') {
    view = (
      <Landing
        user={user}
        onStart={() => navigate('/studio')}
        onSignIn={() => navigate('/login')}
        onOpenChat={openChat}
        onUseTemplate={useTemplate}
        onOpenTemplates={() => navigate('/templates')}
        onNotify={notify}
      />
    );
  } else if (route.name === 'login') {
    view = <LoginPage key={route.mode} mode={route.mode} next={route.next} onNavigate={navigate} notify={notify} />;
  } else if (!user) {
    view = <AppSplash label="Taking you to sign in…" />;
  } else if (route.name === 'studio') {
    view = (
      <Dashboard
        designs={designs}
        brandKit={brandKit}
        onOpenDesign={openDesign}
        onDeleteDesign={deleteDesignById}
        onDuplicateDesign={duplicateDesignById}
        onNewDesign={createDesign}
        onOpenGenerated={openGenerated}
        onUseTemplate={useTemplate}
        onOpenTemplates={() => navigate('/templates')}
        onOpenBrand={() => navigate('/brand')}
        onOpenChat={openChat}
        notify={notify}
      />
    );
  } else if (route.name === 'templates') {
    view = <TemplatesPage onUseTemplate={useTemplate} onOpenChat={openChat} />;
  } else if (route.name === 'brand') {
    view = <BrandPage brandKit={brandKit} onChange={setBrandKit} onOpenChat={openChat} notify={notify} />;
  } else if (route.name === 'apps') {
    view = <AppsPage onOpenChat={openChat} notify={notify} />;
  } else if (route.name === 'editor') {
    const design = designs.find((d) => d.id === route.id) || null;
    if (design) {
      view = (
        <Editor
          key={design.id}
          initialDesign={design}
          brandKit={brandKit}
          onSave={saveDesign}
          notify={notify}
          onContextChange={changeContext}
          onOpenChat={openChat}
          bindActionHandler={bindActionHandler}
        />
      );
    }
  }

  const showFloatingAi = !chatOpen && !initializing && route.name !== 'editor' && route.name !== 'login';

  return (
    <>
      {view}

      {showFloatingAi && (
        <button type="button" className={`ai-fab ${route.name === 'landing' ? 'ai-fab-landing' : ''}`} onClick={openChat} aria-label="Open Vireo AI assistant">
          <span className="ai-fab-orb"><Sparkles size={17} /></span>
          <span className="ai-fab-label">Ask Vireo AI</span>
        </button>
      )}

      <AIChat open={chatOpen} onClose={closeChat} context={contextForChat} onAction={handleAiAction} />

      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => {
          const Icon = TOAST_ICONS[toast.kind] || Info;
          return (
            <div key={toast.id} className={`toast toast-${toast.kind}`} role="status">
              <span className="toast-icon"><Icon size={17} /></span>
              <span className="toast-msg">{toast.message}</span>
              <button type="button" className="toast-close" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
