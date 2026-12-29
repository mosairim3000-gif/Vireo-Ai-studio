import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Coffee,
  Crown,
  Gift,
  Globe,
  Heart,
  Leaf,
  Lightbulb,
  Moon,
  Music,
  Play,
  Quote,
  Rocket,
  Send,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Sun,
  Zap,
} from 'lucide-react';
import type { Design, DesignElement, IconName, Page } from '../types';
import ShapeGraphic from './ShapeGraphic';

export const ICON_COMPONENTS: Record<IconName, typeof Heart> = {
  heart: Heart,
  star: Star,
  sparkles: Sparkles,
  zap: Zap,
  camera: Camera,
  coffee: Coffee,
  music: Music,
  sun: Sun,
  moon: Moon,
  leaf: Leaf,
  crown: Crown,
  rocket: Rocket,
  smile: Smile,
  check: Check,
  globe: Globe,
  gift: Gift,
  lightbulb: Lightbulb,
  play: Play,
  'shopping-bag': ShoppingBag,
  quote: Quote,
  'arrow-right': ArrowRight,
  send: Send,
};

export function IconGraphic({ name, color = '#111111' }: { name?: IconName; color?: string }) {
  const Icon = ICON_COMPONENTS[name || 'sparkles'] || Sparkles;
  return <Icon width="100%" height="100%" color={color} strokeWidth={1.9} aria-hidden="true" />;
}

export function backgroundStyle(bg: Page['background']): CSSProperties {
  if (bg.type === 'gradient') {
    return {
      backgroundColor: bg.color,
      backgroundImage: `linear-gradient(${bg.angle ?? 135}deg, ${bg.color}, ${bg.color2 || bg.color})`,
    };
  }
  return { backgroundColor: bg.color };
}

interface ElementViewProps {
  el: DesignElement;
  interactive?: boolean;
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>, el: DesignElement) => void;
  onDoubleClick?: (event: React.MouseEvent<HTMLDivElement>, el: DesignElement) => void;
}

export function ElementView({ el, interactive, onPointerDown, onDoubleClick }: ElementViewProps) {
  const style: CSSProperties = {
    position: 'absolute',
    left: el.x,
    top: el.y,
    width: el.w,
    height: el.h,
    transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
    opacity: el.opacity ?? 1,
    cursor: interactive ? (el.locked ? 'default' : 'move') : undefined,
  };

  let inner: React.ReactNode;
  if (el.type === 'text') {
    inner = (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          fontFamily: `"${el.fontFamily || 'Plus Jakarta Sans'}", "Plus Jakarta Sans", sans-serif`,
          fontSize: el.fontSize ?? 32,
          fontWeight: el.fontWeight ?? 600,
          fontStyle: el.fontStyle || 'normal',
          color: el.color || '#111111',
          textAlign: el.align || 'left',
          lineHeight: el.lineHeight ?? 1.15,
          letterSpacing: el.letterSpacing ?? 0,
          textTransform: el.textTransform || 'none',
          textDecoration: el.textDecoration || 'none',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'break-word',
          wordBreak: 'break-word',
          textShadow: el.shadow ? '0 4px 24px rgba(0,0,0,0.28)' : undefined,
        }}
      >
        <span>{el.text ?? ''}</span>
      </div>
    );
  } else if (el.type === 'shape') {
    inner = <ShapeGraphic el={el} />;
  } else if (el.type === 'image') {
    inner = (
      <div
        style={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          borderRadius: el.radius ?? 0,
          backgroundColor: 'rgba(0,0,0,0.04)',
        }}
      >
        <img
          src={el.src}
          alt={el.name || ''}
          draggable={false}
          loading="eager"
          crossOrigin="anonymous"
          style={{
            width: '100%',
            height: '100%',
            objectFit: el.fit || 'cover',
            display: 'block',
            filter: el.filter || undefined,
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        />
      </div>
    );
  } else if (el.type === 'sticker') {
    inner = (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: Math.min(el.w, el.h) * 0.88,
          lineHeight: 1,
          fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
          userSelect: 'none',
        }}
      >
        {el.emoji || '✨'}
      </div>
    );
  } else if (el.type === 'icon') {
    inner = (
      <div style={{ width: '100%', height: '100%', color: el.color || '#111111' }}>
        <IconGraphic name={el.icon} color={el.color || '#111111'} />
      </div>
    );
  } else {
    inner = (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div style={{ width: '100%', height: Math.max(2, el.strokeWidth ?? 4), background: el.color || el.fill || '#111111', borderRadius: 99 }} />
      </div>
    );
  }

  return (
    <div
      className="dc-el"
      data-el-id={el.id}
      data-el-type={el.type}
      style={style}
      onPointerDown={onPointerDown ? (e) => onPointerDown(e, el) : undefined}
      onDoubleClick={onDoubleClick ? (e) => onDoubleClick(e, el) : undefined}
    >
      {inner}
    </div>
  );
}

interface DesignCanvasProps {
  page: Page;
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
  interactive?: boolean;
  onElementPointerDown?: (event: ReactPointerEvent<HTMLDivElement>, el: DesignElement) => void;
  onElementDoubleClick?: (event: ReactMouseEvent<HTMLDivElement>, el: DesignElement) => void;
}

export default function DesignCanvas({
  page,
  width,
  height,
  className,
  style,
  interactive,
  onElementPointerDown,
  onElementDoubleClick,
}: DesignCanvasProps) {
  return (
    <div
      className={`dc-page ${className || ''}`}
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        isolation: 'isolate',
        ...backgroundStyle(page.background),
        ...style,
      }}
    >
      {page.elements.map((el) => (
        <ElementView
          key={el.id}
          el={el}
          interactive={interactive}
          onPointerDown={onElementPointerDown}
          onDoubleClick={onElementDoubleClick}
        />
      ))}
    </div>
  );
}

interface DesignThumbProps {
  design: Design | null | undefined;
  pageIndex?: number;
  className?: string;
  style?: CSSProperties;
  padding?: number;
}

export function DesignThumb({ design, pageIndex = 0, className = '', style, padding = 0 }: DesignThumbProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setBox({ w: rect.width, h: rect.height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!design) return <div ref={ref} className={`thumb ${className}`} style={style} />;
  const page = design.pages[Math.min(Math.max(0, pageIndex), design.pages.length - 1)];
  const availW = Math.max(0, box.w - padding * 2);
  const availH = Math.max(0, box.h - padding * 2);
  const scale = availW > 0 && availH > 0 ? Math.min(availW / design.width, availH / design.height) : 0;
  const scaledW = design.width * scale;
  const scaledH = design.height * scale;

  return (
    <div ref={ref} className={`thumb ${className}`} style={{ position: 'relative', overflow: 'hidden', ...style }}>
      {scale > 0 && page && (
        <div
          style={{
            position: 'absolute',
            left: (box.w - scaledW) / 2,
            top: (box.h - scaledH) / 2,
            width: scaledW,
            height: scaledH,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: design.width,
              height: design.height,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <DesignCanvas page={page} width={design.width} height={design.height} />
          </div>
        </div>
      )}
    </div>
  );
}
