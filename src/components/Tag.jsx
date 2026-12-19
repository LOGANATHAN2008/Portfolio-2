/**
 * Monospace pill tag for technologies, categories, and credentials.
 */
export default function Tag({ children, variant = 'ice', className = '' }) {
  const variants = {
    ice: 'bg-surface-ice theme-accent-royal border-surface-border',
    white: 'bg-surface-glass text-ink-primary border-surface-border',
    solid: 'bg-accent-electric text-white border-transparent',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] sm:text-xs font-medium tracking-tight ${
        variants[variant] || variants.ice
      } ${className}`}
    >
      {children}
    </span>
  );
}
