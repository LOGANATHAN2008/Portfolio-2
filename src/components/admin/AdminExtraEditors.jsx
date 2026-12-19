import {
  AlertTriangle,
  Check,
  Clock,
  Megaphone,
  PartyPopper,
  ShieldAlert,
  Sliders,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { FESTIVAL_PRESETS } from '../../context/PortfolioContext';
import {
  AdminCard,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  AdminToggle,
} from './AdminFields';

export function AnnouncementFestivalTab({ settings, updateSettings, onNotify }) {
  const announcement = settings.announcement || {};
  const festival = settings.festival || {};

  const setAnnouncement = (patch) =>
    updateSettings((prev) => ({
      ...prev,
      announcement: { ...prev.announcement, ...patch },
    }));

  const setFestival = (patch) =>
    updateSettings((prev) => ({
      ...prev,
      festival: { ...prev.festival, ...patch },
    }));

  const activeFestivalPreset =
    FESTIVAL_PRESETS.find((f) => f.id === festival.preset) || FESTIVAL_PRESETS[0];

  const previewBg =
    announcement.variant === 'emerald'
      ? 'from-[#064E3B] via-[#047857] to-[#10B981]'
      : announcement.variant === 'amber'
        ? 'from-[#78350F] via-[#D97706] to-[#F59E0B]'
        : announcement.variant === 'midnight'
          ? 'from-[#050D26] via-[#0F172A] to-[#1E293B]'
          : 'from-[#0A1B4D] via-[#1D4ED8] to-[#2F6BFF]';

  return (
    <div className="space-y-6">
      {/* Announcement Bar Manager */}
      <AdminCard
        title="Announcement Bar"
        subtitle="Display a live top notification bar across your portfolio with an optional CTA button."
        action={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
              announcement.enabled
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/40'
                : 'bg-surface-ice text-ink-muted border border-surface-border'
            }`}
          >
            <Megaphone className="h-3 w-3" />
            <span>{announcement.enabled ? 'Live on Site' : 'Off'}</span>
          </span>
        }
      >
        <div className="space-y-4">
          <AdminToggle
            label="Enable Announcement Bar"
            description="Appears cleanly above the floating navigation bar in real time."
            checked={announcement.enabled}
            onChange={(val) => {
              setAnnouncement({ enabled: val });
              onNotify?.(val ? 'Announcement Bar enabled live!' : 'Announcement Bar hidden.');
            }}
          />

          {/* Live Preview Strip */}
          <div className="rounded-2xl border border-surface-border overflow-hidden">
            <div className="px-3 py-1.5 bg-surface-snow font-mono text-[10px] uppercase tracking-wider text-ink-muted border-b border-surface-border">
              Live Preview
            </div>
            <div
              className={`bg-gradient-to-r ${previewBg} px-4 py-2.5 flex flex-wrap items-center justify-center gap-2.5 text-white`}
            >
              {announcement.badge ? (
                <span className="rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                  {announcement.badge}
                </span>
              ) : null}
              <span className="text-xs sm:text-sm font-medium">{announcement.text}</span>
              {announcement.ctaLabel ? (
                <span className="rounded-full bg-white px-2.5 py-0.5 font-display text-[11px] font-bold text-[#0A1B4D]">
                  {announcement.ctaLabel} →
                </span>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AdminInput
              label="Badge Pill"
              value={announcement.badge}
              onChange={(v) => setAnnouncement({ badge: v })}
              placeholder="NEW / OFFER"
            />
            <AdminSelect
              label="Bar Style"
              value={announcement.variant}
              options={[
                { value: 'aurora', label: 'Aurora Blue' },
                { value: 'emerald', label: 'Emerald Green' },
                { value: 'amber', label: 'Warm Amber' },
                { value: 'midnight', label: 'Midnight Dark' },
              ]}
              onChange={(v) => setAnnouncement({ variant: v })}
            />
            <AdminInput
              label="CTA Button Label"
              value={announcement.ctaLabel}
              onChange={(v) => setAnnouncement({ ctaLabel: v })}
              placeholder="Hire Me (optional)"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AdminInput
              label="Announcement Text"
              className="sm:col-span-2"
              value={announcement.text}
              onChange={(v) => setAnnouncement({ text: v })}
            />
            <AdminInput
              label="CTA Link (#section or URL)"
              value={announcement.ctaHref}
              onChange={(v) => setAnnouncement({ ctaHref: v })}
              placeholder="#contact"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminToggle
              label="Continuous Moving Marquee"
              description="Smoothly scrolls the announcement bar across the screen (pauses on hover)."
              checked={announcement.scrolling ?? true}
              onChange={(val) => setAnnouncement({ scrolling: val })}
            />
            <AdminToggle
              label="Allow Visitors to Dismiss"
              description="Shows an X close button on the right edge of the announcement bar."
              checked={announcement.dismissible ?? true}
              onChange={(val) => setAnnouncement({ dismissible: val })}
            />
          </div>
        </div>
      </AdminCard>

      {/* Festival Theme Manager */}
      <AdminCard
        title="Festival Theme Manager"
        subtitle="Transform your portfolio with curated festive greetings, colors, and falling particle effects."
        action={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
              festival.enabled
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-400/40'
                : 'bg-surface-ice text-ink-muted border border-surface-border'
            }`}
          >
            <PartyPopper className="h-3 w-3" />
            <span>{festival.enabled ? `${activeFestivalPreset.emoji} ${activeFestivalPreset.label}` : 'Inactive'}</span>
          </span>
        }
      >
        <div className="space-y-5">
          <AdminToggle
            label="Enable Festival Mode"
            description="Activates festive particles, greeting banner (when announcement bar is off), and optional theme colors."
            checked={festival.enabled}
            onChange={(val) => {
              setFestival({ enabled: val });
              onNotify?.(
                val
                  ? `${activeFestivalPreset.emoji} ${activeFestivalPreset.label} Festival Mode activated!`
                  : 'Festival Mode disabled.'
              );
            }}
          />

          <div>
            <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Select Festival Preset ({FESTIVAL_PRESETS.length} Themes)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {FESTIVAL_PRESETS.map((preset) => {
                const active = festival.preset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setFestival({
                        preset: preset.id,
                        bannerText: preset.greeting,
                        effect: preset.effect,
                      });
                      onNotify?.(`Selected ${preset.emoji} ${preset.label} preset.`);
                    }}
                    className={`relative flex flex-col items-center justify-between gap-1.5 rounded-2xl border p-3 text-center transition-all ${
                      active
                        ? 'border-accent-electric bg-surface-ice shadow-glass'
                        : 'border-surface-border bg-surface-snow hover:border-accent-electric/50'
                    }`}
                  >
                    <span className="text-2xl">{preset.emoji}</span>
                    <span className="font-display text-xs font-bold text-ink-primary leading-tight">
                      {preset.label}
                    </span>
                    <span
                      className="h-1.5 w-8 rounded-full"
                      style={{ backgroundColor: preset.electric }}
                    />
                    {active ? (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent-electric text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {festival.preset === 'custom' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-surface-border bg-surface-snow p-3.5">
              <AdminInput
                label="Custom Emoji"
                value={festival.customEmoji}
                onChange={(v) => setFestival({ customEmoji: v })}
                placeholder="🎊"
              />
              <AdminInput
                label="Festival / Event Name"
                value={festival.customLabel}
                onChange={(v) => setFestival({ customLabel: v })}
                placeholder="Launch Day"
              />
              <label className="block">
                <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Festival Color
                </span>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    value={festival.customColor || '#2F6BFF'}
                    onChange={(e) => setFestival({ customColor: e.target.value })}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-surface-border bg-transparent"
                  />
                  <span className="font-mono text-xs text-ink-muted">
                    {festival.customColor || '#2F6BFF'}
                  </span>
                </div>
              </label>
            </div>
          ) : null}

          <AdminInput
            label="Festival Greeting Banner Text"
            value={festival.bannerText}
            onChange={(v) => setFestival({ bannerText: v })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminSelect
              label="Particle Effect"
              value={festival.effect}
              options={[
                { value: 'sparkles', label: 'Golden Sparkles ✨' },
                { value: 'snow', label: 'Snowfall ❄️' },
                { value: 'confetti', label: 'Celebration Confetti 🎉' },
                { value: 'petals', label: 'Blossom Petals 🌸' },
                { value: 'none', label: 'No Particles' },
              ]}
              onChange={(v) => setFestival({ effect: v })}
            />
            <AdminSelect
              label="Particle Intensity"
              value={festival.intensity}
              options={[
                { value: 'subtle', label: 'Subtle (22 particles)' },
                { value: 'medium', label: 'Medium (42 particles)' },
                { value: 'festive', label: 'Festive (68 particles)' },
              ]}
              onChange={(v) => setFestival({ intensity: v })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminToggle
              label="Show Greeting Banner"
              description="Displays the festival banner at the top when no announcement overrides it."
              checked={festival.showBanner ?? true}
              onChange={(val) => setFestival({ showBanner: val })}
            />
            <AdminToggle
              label="Apply Festival Accent Colors"
              description="Dynamically shifts portfolio accent gradients to match the festival palette."
              checked={festival.applyThemeColors ?? true}
              onChange={(val) => setFestival({ applyThemeColors: val })}
            />
          </div>
        </div>
      </AdminCard>
    </div>
  );
}

export function MaintenanceFeaturesTab({ settings, updateSettings, onNotify }) {
  const maintenance = settings.maintenance || {};
  const features = settings.features || {};

  const setMaintenance = (patch) =>
    updateSettings((prev) => ({
      ...prev,
      maintenance: { ...prev.maintenance, ...patch },
    }));

  const setFeature = (key, val) => {
    updateSettings((prev) => ({
      ...prev,
      features: { ...prev.features, [key]: val },
    }));
    onNotify?.(`Feature setting updated.`);
  };

  return (
    <div className="space-y-6">
      {/* Maintenance Mode Manager */}
      <AdminCard
        title="Maintenance Mode"
        subtitle="Temporarily lock the public portfolio behind a branded maintenance screen while keeping Admin Studio accessible."
        action={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
              maintenance.enabled
                ? 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-400/40'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/40'
            }`}
          >
            {maintenance.enabled ? (
              <ShieldAlert className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{maintenance.enabled ? 'Maintenance Active' : 'Site Live'}</span>
          </span>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              When Maintenance Mode is enabled, visitors immediately see your Maintenance Screen upon closing Admin Studio. You can always return here via the <strong>Admin Access</strong> button on that screen or <code>Ctrl+Shift+A</code>.
            </p>
          </div>

          <AdminToggle
            label="Enable Maintenance Mode"
            description="Activates the full-screen branded maintenance screen on the live site."
            checked={maintenance.enabled}
            onChange={(val) => {
              setMaintenance({ enabled: val });
              onNotify?.(
                val ? 'Maintenance Mode ON — active when you close Admin.' : 'Site is LIVE again!',
                val ? 'warn' : 'ok'
              );
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminInput
              label="Maintenance Headline"
              value={maintenance.title}
              onChange={(v) => setMaintenance({ title: v })}
            />
            <AdminInput
              label="ETA / Status Badge"
              value={maintenance.eta}
              onChange={(v) => setMaintenance({ eta: v })}
              placeholder="Returning Shortly"
            />
          </div>

          <AdminTextarea
            label="Maintenance Message"
            rows={3}
            value={maintenance.message}
            onChange={(v) => setMaintenance({ message: v })}
          />

          <AdminToggle
            label="Show Direct Contact Links (WhatsApp & Email)"
            description="Lets visitors still reach you directly while updates are underway."
            checked={maintenance.showContactLinks ?? true}
            onChange={(val) => setMaintenance({ showContactLinks: val })}
          />

          {/* Compact Maintenance Preview */}
          <div className="rounded-2xl border border-surface-border bg-surface-snow p-5 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-editorial-gradient text-white">
              <Wrench className="h-4 w-4" />
            </div>
            {maintenance.eta ? (
              <span className="mt-3 inline-flex items-center gap-1 rounded-full border theme-pill-soft px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                <Clock className="h-3 w-3" />
                {maintenance.eta}
              </span>
            ) : null}
            <p className="mt-2 font-display text-base font-bold text-ink-primary">
              {maintenance.title}
            </p>
            <p className="mt-1 text-xs text-ink-muted max-w-md mx-auto">
              {maintenance.message}
            </p>
          </div>
        </div>
      </AdminCard>

      {/* Feature Flags Matrix */}
      <AdminCard
        title="Interactive Features & Controls"
        subtitle="Toggle UI modules, micro-interactions, and section widgets in real time."
        action={<Sliders className="h-4 w-4 text-accent-electric" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <AdminToggle
            label="Command Palette (Ctrl + K / /)"
            description="Spotlight quick-jump search modal & footer trigger."
            checked={features.commandPalette ?? true}
            onChange={(val) => setFeature('commandPalette', val)}
          />
          <AdminToggle
            label="Slingshot Back-to-Top Button"
            description="Floating pull-to-launch scroll progress sphere."
            checked={features.backToTop ?? true}
            onChange={(val) => setFeature('backToTop', val)}
          />
          <AdminToggle
            label="Navigation Arc Beam"
            description="Flying curved blue beam & icon shuttle on section jump."
            checked={features.navigationBeam ?? true}
            onChange={(val) => setFeature('navigationBeam', val)}
          />
          <AdminToggle
            label="Hero Pulsing Availability Dot"
            description="Live status indicator inside the Hero eyebrow badge."
            checked={features.availableBadge ?? true}
            onChange={(val) => setFeature('availableBadge', val)}
          />
          <AdminToggle
            label="Contact Form"
            description="Interactive glass contact form with FoldSend."
            checked={features.showContactForm ?? true}
            onChange={(val) => setFeature('showContactForm', val)}
          />
          <AdminToggle
            label="WhatsApp Slingshot Launcher"
            description="Elastic pull-to-launch WhatsApp card in Contact."
            checked={features.showWhatsappSling ?? true}
            onChange={(val) => setFeature('showWhatsappSling', val)}
          />
          <AdminToggle
            label="Hero 3D WebGL Particles"
            description="Interactive particle network behind the hero."
            checked={settings.heroParticles ?? true}
            onChange={(val) =>
              updateSettings((p) => ({ ...p, heroParticles: val }))
            }
          />
          <AdminToggle
            label="Live GitHub Repositories Bar"
            description="Expandable GitHub API repository carousel under Projects."
            checked={settings.sections?.githubRepos ?? true}
            onChange={(val) =>
              updateSettings((p) => ({
                ...p,
                sections: { ...p.sections, githubRepos: val },
              }))
            }
          />
        </div>
      </AdminCard>
    </div>
  );
}
