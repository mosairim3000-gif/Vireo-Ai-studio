import type { DesignElement } from '../types';
import {
  ARROW_PATH,
  BLOB_PATH,
  BURST_INNER_RATIO,
  BURST_POINTS_COUNT,
  HEART_PATH,
  pointsAttr,
  STAR_INNER_RATIO,
  STAR_POINTS_COUNT,
  starPoints,
} from '../lib/shapes';
import { clamp } from '../lib/utils';

export default function ShapeGraphic({ el }: { el: DesignElement }) {
  const w = Math.max(1, el.w);
  const h = Math.max(1, el.h);
  const fill = el.fill || '#111111';
  const kind = el.shape || 'rect';
  const sw = clamp(el.strokeWidth ?? Math.min(w, h) * 0.1, 1, Math.min(w, h) / 2);
  const rx = clamp(el.radius ?? 0, 0, Math.min(w, h) / 2);

  let content: React.ReactNode = null;
  switch (kind) {
    case 'roundRect':
      content = <rect x={0} y={0} width={w} height={h} rx={rx} ry={rx} fill={fill} />;
      break;
    case 'ellipse':
      content = <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={fill} />;
      break;
    case 'triangle':
      content = <polygon points={`${w / 2},0 ${w},${h} 0,${h}`} fill={fill} />;
      break;
    case 'star':
      content = (
        <polygon
          points={pointsAttr(starPoints(w, h, STAR_POINTS_COUNT, STAR_INNER_RATIO))}
          fill={fill}
        />
      );
      break;
    case 'burst':
      content = (
        <polygon
          points={pointsAttr(starPoints(w, h, BURST_POINTS_COUNT, BURST_INNER_RATIO))}
          fill={fill}
        />
      );
      break;
    case 'diamond':
      content = <polygon points={`${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}`} fill={fill} />;
      break;
    case 'blob':
      content = <path d={BLOB_PATH} fill={fill} transform={`scale(${w / 100}, ${h / 100})`} />;
      break;
    case 'arch':
      content = (
        <path
          d={`M0 ${h} L0 ${h / 2} A ${w / 2} ${h / 2} 0 0 1 ${w} ${h / 2} L${w} ${h} Z`}
          fill={fill}
        />
      );
      break;
    case 'ring':
      content = (
        <ellipse
          cx={w / 2}
          cy={h / 2}
          rx={Math.max(0.5, w / 2 - sw / 2)}
          ry={Math.max(0.5, h / 2 - sw / 2)}
          fill="none"
          stroke={fill}
          strokeWidth={sw}
        />
      );
      break;
    case 'heart':
      content = <path d={HEART_PATH} fill={fill} transform={`scale(${w / 100}, ${h / 100})`} />;
      break;
    case 'arrow':
      content = <path d={ARROW_PATH} fill={fill} transform={`scale(${w / 100}, ${h / 100})`} />;
      break;
    case 'rect':
    default:
      content = <rect x={0} y={0} width={w} height={h} fill={fill} />;
      break;
  }

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden="true"
    >
      {content}
    </svg>
  );
}
