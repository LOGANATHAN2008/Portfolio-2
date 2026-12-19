import JellyRadio from './JellyRadio';

/**
 * Category filter bar powered by JellyRadio physics:
 * Swelling active chip pushes neighbors smoothly along a staggered spring wave.
 */
export default function FilterTabs({
  tabs = [],
  activeTab,
  onChange,
  counts = null,
  ariaLabel = 'Filter items',
  className = '',
}) {
  const items = tabs.map((tab) => ({
    value: tab,
    label: tab,
    count: counts && typeof counts[tab] === 'number' ? counts[tab] : null,
  }));

  return (
    <JellyRadio
      items={items}
      value={activeTab}
      onChange={(nextValue) => onChange?.(nextValue)}
      ariaLabel={ariaLabel}
      size="md"
      gap={8}
      radius={18}
      swell={0.2}
      barge={6}
      shrink={0.05}
      jelly={1}
      bounce={0.25}
      stagger={22}
      stiffness={580}
      className={className}
    />
  );
}
