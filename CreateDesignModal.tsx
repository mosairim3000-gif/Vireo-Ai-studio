import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Circle,
  FileText,
  Image as ImageIcon,
  LayoutTemplate,
  Megaphone,
  MonitorPlay,
  RectangleHorizontal,
  Smartphone,
  Square,
  StickyNote,
} from 'lucide-react';
import Modal from './Modal';
import { FORMATS } from '../data/library';
import type { FormatPreset } from '../types';
import { clamp } from '../lib/utils';

interface CreateDesignModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: { title: string; width: number; height: number; category: string }) => void;
}

const FORMAT_ICONS: Record<string, typeof Square> = {
  square: Square,
  story: Smartphone,
  video: MonitorPlay,
  slides: LayoutTemplate,
  poster: StickyNote,
  flyer: FileText,
  card: RectangleHorizontal,
  doc: FileText,
  menu: BookOpen,
  circle: Circle,
  cover: ImageIcon,
  banner: Megaphone,
};

export default function CreateDesignModal({ open, onClose, onCreate }: CreateDesignModalProps) {
  const [formatId, setFormatId] = useState<string>('ig-post');
  const [title, setTitle] = useState('');
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setFormatId('ig-post');
    setTitle('');
    setWidth(1080);
    setHeight(1080);
    setError('');
  }, [open]);

  const chooseFormat = (format: FormatPreset) => {
    setFormatId(format.id);
    setWidth(format.width);
    setHeight(format.height);
    setError('');
  };

  const chooseCustom = () => {
    setFormatId('custom');
    setError('');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const w = Math.round(Number(width));
    const h = Math.round(Number(height));
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 100 || h < 100) {
      setError('Use a width and height of at least 100 px.');
      return;
    }
    if (w > 4000 || h > 4000) {
      setError('The maximum canvas size is 4000 × 4000 px.');
      return;
    }
    const preset = FORMATS.find((f) => f.id === formatId);
    onCreate({
      title: title.trim() || preset?.label || 'Untitled design',
      width: w,
      height: h,
      category: preset?.category || 'Custom',
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a new design" subtitle="Pick a format or dial in your own canvas size." size="lg">
      <form onSubmit={submit} className="create-form">
        <div className="create-formats">
          {FORMATS.map((format) => {
            const Icon = FORMAT_ICONS[format.icon] || Square;
            const active = formatId === format.id;
            return (
              <button
                key={format.id}
                type="button"
                className={`create-format ${active ? 'is-active' : ''}`}
                onClick={() => chooseFormat(format)}
                aria-pressed={active}
              >
                <span className="create-format-icon"><Icon size={20} /></span>
                <span className="create-format-name">{format.label}</span>
                <span className="create-format-size">{format.width} × {format.height}</span>
              </button>
            );
          })}
          <button
            type="button"
            className={`create-format create-format-custom ${formatId === 'custom' ? 'is-active' : ''}`}
            onClick={chooseCustom}
            aria-pressed={formatId === 'custom'}
          >
            <span className="create-format-icon"><span className="custom-dims-icon">↔</span></span>
            <span className="create-format-name">Custom size</span>
            <span className="create-format-size">Up to 4000 px</span>
          </button>
        </div>

        <div className="create-fields">
          <label className="field grow">
            <span>Design name <em>optional</em></span>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled design" maxLength={60} />
          </label>
          <label className="field size-field">
            <span>Width</span>
            <div className="dim-input">
              <input
                type="number"
                min={100}
                max={4000}
                value={width}
                onChange={(e) => { setWidth(Number(e.target.value)); setFormatId('custom'); }}
              />
              <small>px</small>
            </div>
          </label>
          <span className="dim-x">×</span>
          <label className="field size-field">
            <span>Height</span>
            <div className="dim-input">
              <input
                type="number"
                min={100}
                max={4000}
                value={height}
                onChange={(e) => { setHeight(Number(e.target.value)); setFormatId('custom'); }}
              />
              <small>px</small>
            </div>
          </label>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="create-actions">
          <span className="create-hint">Everything is editable later — size included with one-click resize.</span>
          <div className="create-actions-btns">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create blank canvas <ArrowRight size={16} /></button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
