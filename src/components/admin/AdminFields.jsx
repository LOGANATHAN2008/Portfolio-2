import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';

export function AdminCard({ title, subtitle, action, children, className = '' }) {
  return (
    <div
      className={`rounded-[24px] border border-surface-border bg-surface-glass/90 backdrop-blur-xl p-5 sm:p-6 shadow-glass ${className}`}
    >
      {title || action ? (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-surface-border/60 pb-4">
          <div>
            {title ? (
              <h3 className="font-display text-base sm:text-lg font-bold text-ink-primary">
                {title}
              </h3>
            ) : null}
            {subtitle ? (
              <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function AdminInput({ label, value, onChange, placeholder, type = 'text', hint, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-sans theme-input outline-none transition-colors focus:ring-2 focus:ring-accent-electric/30"
      />
      {hint ? <span className="mt-1 block text-[11px] text-ink-muted">{hint}</span> : null}
    </label>
  );
}

export function AdminTextarea({ label, value, onChange, placeholder, rows = 3, hint, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-sans theme-input outline-none transition-colors resize-y focus:ring-2 focus:ring-accent-electric/30"
      />
      {hint ? <span className="mt-1 block text-[11px] text-ink-muted">{hint}</span> : null}
    </label>
  );
}

export function AdminSelect({ label, value, onChange, options = [], className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-sans theme-input outline-none transition-colors focus:ring-2 focus:ring-accent-electric/30"
      >
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export function AdminToggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-surface-border bg-surface-snow/70 px-4 py-3">
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold text-ink-primary">{label}</p>
        {description ? <p className="text-xs text-ink-muted mt-0.5">{description}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer ${
          checked
            ? 'border-accent-electric bg-accent-electric'
            : 'border-surface-border bg-surface-ice'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function AdminTagEditor({ label, tags = [], onChange, placeholder = 'Add item & press Enter' }) {
  const [draft, setDraft] = useState('');

  const addTag = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!tags.includes(clean)) {
      onChange([...tags, clean]);
    }
    setDraft('');
  };

  return (
    <div>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1.5 rounded-full border theme-pill-soft px-3 py-1 font-accent text-xs font-semibold"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => onChange(tags.filter((_, i) => i !== idx))}
              aria-label={`Remove ${tag}`}
              className="rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-xl border px-3.5 py-2 text-sm theme-input outline-none"
        />
        <button
          type="button"
          onClick={addTag}
          className="inline-flex items-center gap-1 rounded-xl border border-surface-border bg-surface-ice px-3.5 py-2 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric hover:text-accent-electric transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}

export function AdminStringListEditor({ label, items = [], onChange, placeholder = 'Add bullet point' }) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    onChange([...items, clean]);
    setDraft('');
  };

  return (
    <div>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <div className="space-y-2 mb-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="flex-1 rounded-xl border px-3 py-2 text-sm theme-input outline-none"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label="Delete row"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-surface-snow text-ink-muted hover:border-red-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-xl border px-3.5 py-2 text-sm theme-input outline-none"
        />
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 rounded-xl border border-surface-border bg-surface-ice px-3.5 py-2 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}

export function AdminImageField({ label, value, onChange, onNotify }) {
  const inputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.8 * 1024 * 1024) {
      onNotify?.('Image exceeds 1.8MB — please use a compressed image or URL.', 'warn');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
        onNotify?.('Image uploaded and applied.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-surface-border bg-surface-snow">
          {value ? (
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-5 w-5 text-ink-muted" />
          )}
        </div>
        <input
          type="text"
          value={value?.startsWith('data:') ? '(Uploaded custom image)' : value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL or upload file..."
          className="flex-1 rounded-xl border px-3.5 py-2.5 text-sm theme-input outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-surface-border bg-surface-ice px-3.5 py-2.5 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric hover:text-accent-electric transition-colors shrink-0"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload</span>
        </button>
      </div>
    </div>
  );
}

export function AdminPdfField({ label, value, filename, onChange, onFilenameChange, onNotify }) {
  const inputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      onNotify?.('PDF exceeds 2.5MB — please use a smaller PDF or URL.', 'warn');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
        onFilenameChange?.(file.name);
        onNotify?.(`Uploaded ${file.name} live!`);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      {label ? (
        <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      ) : null}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-surface-ice text-accent-electric">
          <FileText className="h-5 w-5" />
        </div>
        <input
          type="text"
          value={value?.startsWith('data:') ? `Uploaded: ${filename || 'Resume.pdf'}` : value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/Loganathan-M-Resume.pdf"
          className="flex-1 rounded-xl border px-3.5 py-2.5 text-sm theme-input outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-surface-border bg-surface-ice px-3.5 py-2.5 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric hover:text-accent-electric transition-colors shrink-0"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload PDF</span>
        </button>
      </div>
    </div>
  );
}
