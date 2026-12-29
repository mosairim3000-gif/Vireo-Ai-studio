export type ThemeMode = 'light' | 'dark' | 'aurora';
export type AccentName = 'ember' | 'violet' | 'mint' | 'gold' | 'rose';

export type ElementType = 'text' | 'shape' | 'image' | 'sticker' | 'icon' | 'line';

export type ShapeKind =
  | 'rect'
  | 'roundRect'
  | 'ellipse'
  | 'triangle'
  | 'star'
  | 'burst'
  | 'diamond'
  | 'blob'
  | 'arch'
  | 'ring'
  | 'heart'
  | 'arrow';

export type IconName =
  | 'heart'
  | 'star'
  | 'sparkles'
  | 'zap'
  | 'camera'
  | 'coffee'
  | 'music'
  | 'sun'
  | 'moon'
  | 'leaf'
  | 'crown'
  | 'rocket'
  | 'smile'
  | 'check'
  | 'globe'
  | 'gift'
  | 'lightbulb'
  | 'play'
  | 'shopping-bag'
  | 'quote'
  | 'arrow-right'
  | 'send';

export interface DesignElement {
  id: string;
  type: ElementType;
  name?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number;
  opacity?: number;
  locked?: boolean;

  /* text */
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  fontStyle?: 'normal' | 'italic';
  color?: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase';
  textDecoration?: 'none' | 'underline';
  shadow?: boolean;

  /* shape */
  shape?: ShapeKind;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;

  /* image */
  src?: string;
  fit?: 'cover' | 'contain';
  filter?: string;

  /* sticker */
  emoji?: string;

  /* icon */
  icon?: IconName;
}

export interface Background {
  type: 'solid' | 'gradient';
  color: string;
  color2?: string;
  angle?: number;
}

export interface Page {
  id: string;
  name: string;
  background: Background;
  elements: DesignElement[];
}

export interface Design {
  id: string;
  title: string;
  width: number;
  height: number;
  category?: string;
  pages: Page[];
  createdAt: number;
  updatedAt: number;
}

export interface BrandColor {
  name: string;
  hex: string;
}

export interface BrandKit {
  name: string;
  colors: BrandColor[];
  headingFont: string;
  bodyFont: string;
}

export interface TemplateDef {
  id: string;
  title: string;
  category: string;
  description: string;
  width: number;
  height: number;
  tags: string[];
  build: () => Page;
}

export interface FormatPreset {
  id: string;
  label: string;
  category: string;
  width: number;
  height: number;
  icon: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  actionResult?: string;
  error?: boolean;
}

export type ToastKind = 'success' | 'info' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  kind: ToastKind;
}

export type AiAction = Record<string, unknown> & { type: string };
