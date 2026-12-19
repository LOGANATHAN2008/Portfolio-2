import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  Globe,
  Layers,
  MessageSquareQuote,
  Palette,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { ACCENT_PRESETS } from '../../context/PortfolioContext';
import {
  AdminCard,
  AdminImageField,
  AdminInput,
  AdminPdfField,
  AdminSelect,
  AdminStringListEditor,
  AdminTagEditor,
  AdminTextarea,
  AdminToggle,
} from './AdminFields';

const ICON_OPTIONS = ['Github', 'Linkedin', 'Instagram', 'MessageCircle', 'Globe', 'Mail'];
const SKILL_ICON_OPTIONS = [
  'Code2',
  'Palette',
  'Braces',
  'Atom',
  'Terminal',
  'Sparkles',
  'Server',
  'Database',
  'Flame',
  'Cloud',
  'GitBranch',
  'Laptop',
  'Film',
  'Image',
];
const CERT_ICON_OPTIONS = ['Layout', 'Cpu', 'ShieldCheck', 'Sparkles', 'Lock', 'BarChart3'];

function moveItem(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function DashboardTab({
  data,
  settings,
  updateSettings,
  onNavigateTab,
  onExportJson,
  onImportJson,
  onResetAll,
  onNotify,
}) {
  const importRef = useRef(null);

  const stats = [
    { label: 'Projects', count: data.projects.items.length, tab: 'projects', icon: Briefcase },
    { label: 'Skills', count: data.skills.items.length, tab: 'skills', icon: Code2 },
    { label: 'Certifications', count: data.certifications.items.length, tab: 'skills', icon: Award },
    { label: 'Client Voices', count: data.reviews.items.length, tab: 'reviews', icon: MessageSquareQuote },
  ];

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        onImportJson(parsed);
        onNotify('Portfolio backup imported and applied live!');
      } catch (err) {
        onNotify(err.message || 'Invalid JSON file.', 'warn');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => onNavigateTab(s.tab)}
              className="group rounded-[22px] border border-surface-border bg-surface-glass/90 p-5 text-left shadow-glass hover:border-accent-electric hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-surface-ice text-accent-electric">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted group-hover:text-accent-electric">
                  Manage →
                </span>
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-ink-primary tabular-nums">
                {s.count}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">{s.label}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <AdminCard
          title="Quick Section Visibility"
          subtitle="Show or hide any section on your live portfolio instantaneously."
          className="lg:col-span-7"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ['about', 'About Section'],
              ['education', 'Experience & Education'],
              ['projects', 'Selected Projects'],
              ['githubRepos', 'Live GitHub Repos Drawer'],
              ['skills', 'Technical Skills'],
              ['certifications', 'Certifications'],
              ['reviews', 'Client Voices'],
              ['showreel', 'Motion Showreel Video'],
              ['contact', 'Contact & WhatsApp Sling'],
            ].map(([key, label]) => (
              <AdminToggle
                key={key}
                label={label}
                checked={settings.sections?.[key] ?? true}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, [key]: val },
                  }))
                }
              />
            ))}
          </div>
        </AdminCard>

        <AdminCard
          title="Backup & Quick Actions"
          subtitle="All edits auto-save to this browser. Export a JSON snapshot anytime."
          className="lg:col-span-5"
        >
          <div className="space-y-3">
            <button
              type="button"
              onClick={onExportJson}
              className="flex w-full items-center justify-between rounded-2xl border border-surface-border bg-surface-snow px-4 py-3.5 text-left hover:border-accent-electric transition-colors"
            >
              <div>
                <p className="font-display text-sm font-bold text-ink-primary">Export Backup JSON</p>
                <p className="text-xs text-ink-muted">Download all portfolio data & theme settings</p>
              </div>
              <Download className="h-4 w-4 text-accent-electric shrink-0" />
            </button>

            <input
              ref={importRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="flex w-full items-center justify-between rounded-2xl border border-surface-border bg-surface-snow px-4 py-3.5 text-left hover:border-accent-electric transition-colors"
            >
              <div>
                <p className="font-display text-sm font-bold text-ink-primary">Import Backup JSON</p>
                <p className="text-xs text-ink-muted">Restore from a previously saved .json file</p>
              </div>
              <Upload className="h-4 w-4 text-accent-electric shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('theme')}
              className="flex w-full items-center justify-between rounded-2xl border border-surface-border bg-surface-snow px-4 py-3.5 text-left hover:border-accent-electric transition-colors"
            >
              <div>
                <p className="font-display text-sm font-bold text-ink-primary">Theme & Accent Studio</p>
                <p className="text-xs text-ink-muted">Customize palette, particles & Admin PIN</p>
              </div>
              <Palette className="h-4 w-4 text-accent-electric shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all custom edits back to factory defaults?')) {
                  onResetAll();
                }
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-red-300/60 bg-red-50/70 dark:border-red-500/30 dark:bg-red-950/25 px-4 py-3.5 text-left hover:border-red-500 transition-colors"
            >
              <div>
                <p className="font-display text-sm font-bold text-red-600 dark:text-red-400">
                  Reset to Defaults
                </p>
                <p className="text-xs text-red-500/80">Restore original portfolio copy & assets</p>
              </div>
              <RotateCcw className="h-4 w-4 text-red-500 shrink-0" />
            </button>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}

export function BrandHeroTab({ data, updateSectionData, onNotify }) {
  const brand = data.brand;
  const hero = data.hero;

  const setBrand = (field, val) =>
    updateSectionData('brand', (prev) => ({ ...prev, [field]: val }));
  const setHero = (field, val) =>
    updateSectionData('hero', (prev) => ({ ...prev, [field]: val }));

  return (
    <div className="space-y-6">
      <AdminCard title="Brand Identity & Resume PDF" subtitle="Navbar brand mark, watermark, portraits, and live PDF resume.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminInput label="Full Name" value={brand.name} onChange={(v) => setBrand('name', v)} />
          <AdminInput label="Short Brand" value={brand.shortBrand} onChange={(v) => setBrand('shortBrand', v)} />
          <AdminInput label="Navbar Subtitle" value={brand.subtitle} onChange={(v) => setBrand('subtitle', v)} />
          <AdminInput label="Hero Watermark" value={brand.watermark} onChange={(v) => setBrand('watermark', v)} />
        </div>

        <div className="mt-5 space-y-4">
          <AdminPdfField
            label="Resume PDF (Live Viewer & Downloads)"
            value={brand.resumeUrl}
            filename={brand.resumeFilename}
            onChange={(v) => setBrand('resumeUrl', v)}
            onFilenameChange={(fn) => setBrand('resumeFilename', fn)}
            onNotify={onNotify}
          />
          <AdminImageField
            label="Hero Cutout Image"
            value={brand.cutoutImage}
            onChange={(v) => setBrand('cutoutImage', v)}
            onNotify={onNotify}
          />
          <AdminImageField
            label="About Portrait Image"
            value={brand.aboutImage}
            onChange={(v) => setBrand('aboutImage', v)}
            onNotify={onNotify}
          />
        </div>
      </AdminCard>

      <AdminCard title="Hero Copy & Call-to-Actions" subtitle="Headline, rotating typewriter roles, tagline, and buttons.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminInput label="Eyebrow Badge" value={hero.eyebrow} onChange={(v) => setHero('eyebrow', v)} />
          <AdminInput label="Hero Heading" value={hero.heading} onChange={(v) => setHero('heading', v)} />
          <AdminInput label="Primary CTA" value={hero.primaryCta} onChange={(v) => setHero('primaryCta', v)} />
          <AdminInput label="Secondary CTA" value={hero.secondaryCta} onChange={(v) => setHero('secondaryCta', v)} />
        </div>
        <div className="mt-4 space-y-4">
          <AdminInput label="Tagline" value={hero.tagline} onChange={(v) => setHero('tagline', v)} />
          <AdminTextarea label="Intro Paragraph" value={hero.intro} onChange={(v) => setHero('intro', v)} rows={3} />
          <AdminStringListEditor
            label="Typewriter Rotating Roles"
            items={hero.roles}
            onChange={(next) => setHero('roles', next)}
            placeholder="Add role title..."
          />
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminCard title="Hero Stats Strip" subtitle="4 metric cards below the hero.">
          <div className="space-y-3">
            {hero.stats.map((stat, idx) => (
              <div key={stat.id || idx} className="grid grid-cols-3 gap-2 rounded-2xl border border-surface-border bg-surface-snow p-3">
                <AdminInput
                  label="Label"
                  value={stat.label}
                  onChange={(v) => {
                    const next = [...hero.stats];
                    next[idx] = { ...stat, label: v };
                    setHero('stats', next);
                  }}
                />
                {stat.type === 'counter' ? (
                  <>
                    <AdminInput
                      label="Value"
                      type="number"
                      value={stat.value}
                      onChange={(v) => {
                        const next = [...hero.stats];
                        next[idx] = { ...stat, value: Number(v) || 0 };
                        setHero('stats', next);
                      }}
                    />
                    <AdminInput
                      label="Suffix"
                      value={stat.suffix}
                      onChange={(v) => {
                        const next = [...hero.stats];
                        next[idx] = { ...stat, suffix: v };
                        setHero('stats', next);
                      }}
                    />
                  </>
                ) : (
                  <AdminInput
                    label="Display Text"
                    className="col-span-2"
                    value={stat.display}
                    onChange={(v) => {
                      const next = [...hero.stats];
                      next[idx] = { ...stat, display: v };
                      setHero('stats', next);
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="Orbit Tech Badges" subtitle="4 floating badges around your hero portrait.">
          <div className="space-y-3">
            {hero.orbitBadges.map((badge, idx) => (
              <div key={badge.id || idx} className="grid grid-cols-2 gap-2 rounded-2xl border border-surface-border bg-surface-snow p-3">
                <AdminInput
                  label="Title"
                  value={badge.label}
                  onChange={(v) => {
                    const next = [...hero.orbitBadges];
                    next[idx] = { ...badge, label: v };
                    setHero('orbitBadges', next);
                  }}
                />
                <AdminInput
                  label="Detail"
                  value={badge.detail}
                  onChange={(v) => {
                    const next = [...hero.orbitBadges];
                    next[idx] = { ...badge, detail: v };
                    setHero('orbitBadges', next);
                  }}
                />
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}

export function SocialContactTab({ data, updateSectionData }) {
  const hero = data.hero;
  const contact = data.contact;
  const footer = data.footer;

  const renderSocialList = (list, onListChange) => (
    <div className="space-y-3">
      {list.map((item, idx) => (
        <div
          key={`${item.name}-${idx}`}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-2xl border border-surface-border bg-surface-snow p-3"
        >
          <AdminInput
            label="Label / Name"
            className="sm:col-span-4"
            value={item.name}
            onChange={(v) => {
              const next = [...list];
              next[idx] = { ...item, name: v };
              onListChange(next);
            }}
          />
          <AdminSelect
            label="Icon"
            className="sm:col-span-3"
            value={item.icon}
            options={ICON_OPTIONS}
            onChange={(v) => {
              const next = [...list];
              next[idx] = { ...item, icon: v };
              onListChange(next);
            }}
          />
          <AdminInput
            label="Profile URL"
            className="sm:col-span-4"
            value={item.href}
            onChange={(v) => {
              const next = [...list];
              next[idx] = { ...item, href: v };
              onListChange(next);
            }}
          />
          <button
            type="button"
            onClick={() => onListChange(list.filter((_, i) => i !== idx))}
            aria-label="Remove link"
            className="sm:col-span-1 flex h-10 w-full items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-ink-muted hover:border-red-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <AdminCard
        title="Hero Social Links"
        subtitle="Icon buttons shown right below your Hero CTAs."
        action={
          <button
            type="button"
            onClick={() =>
              updateSectionData('hero', (prev) => ({
                ...prev,
                socials: [
                  ...prev.socials,
                  { name: 'New Link', href: 'https://', icon: 'Globe' },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-3.5 py-1.5 font-display text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Social</span>
          </button>
        }
      >
        {renderSocialList(hero.socials, (next) =>
          updateSectionData('hero', (prev) => ({ ...prev, socials: next }))
        )}
      </AdminCard>

      <AdminCard
        title="Footer Social Links"
        subtitle="Icon buttons shown inside the Sapphire footer."
        action={
          <button
            type="button"
            onClick={() =>
              updateSectionData('footer', (prev) => ({
                ...prev,
                socials: [
                  ...prev.socials,
                  { name: 'New Link', href: 'https://', icon: 'Globe' },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-3.5 py-1.5 font-display text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Social</span>
          </button>
        }
      >
        {renderSocialList(footer.socials, (next) =>
          updateSectionData('footer', (prev) => ({ ...prev, socials: next }))
        )}
      </AdminCard>

      <AdminCard title="Contact Section & Footer Info" subtitle="Email, phone, location, WhatsApp Sling URL, and copyright.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminInput
            label="WhatsApp Direct URL"
            value={contact.whatsappUrl}
            onChange={(v) => updateSectionData('contact', (p) => ({ ...p, whatsappUrl: v }))}
          />
          <AdminInput
            label="WhatsApp Label"
            value={contact.whatsappLabel}
            onChange={(v) => updateSectionData('contact', (p) => ({ ...p, whatsappLabel: v }))}
          />
          <AdminInput
            label="Marquee Phrase"
            value={contact.marqueePhrase}
            onChange={(v) => updateSectionData('contact', (p) => ({ ...p, marqueePhrase: v }))}
          />
          <AdminInput
            label="Contact Description"
            value={contact.description}
            onChange={(v) => updateSectionData('contact', (p) => ({ ...p, description: v }))}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {contact.cards.map((card, idx) => (
            <div key={card.id} className="rounded-2xl border border-surface-border bg-surface-snow p-3 space-y-2">
              <AdminInput
                label={card.label}
                value={card.value}
                onChange={(v) => {
                  const next = [...contact.cards];
                  next[idx] = { ...card, value: v };
                  updateSectionData('contact', (p) => ({ ...p, cards: next }));
                }}
              />
              {card.href !== null ? (
                <AdminInput
                  label="Link Href"
                  value={card.href}
                  onChange={(v) => {
                    const next = [...contact.cards];
                    next[idx] = { ...card, href: v };
                    updateSectionData('contact', (p) => ({ ...p, cards: next }));
                  }}
                />
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminInput
            label="Footer Tagline"
            value={footer.tagline}
            onChange={(v) => updateSectionData('footer', (p) => ({ ...p, tagline: v }))}
          />
          <AdminInput
            label="Footer Copyright"
            value={footer.copyright}
            onChange={(v) => updateSectionData('footer', (p) => ({ ...p, copyright: v }))}
          />
          <AdminInput
            label="Footer Locations"
            value={footer.contactInfo.locations}
            onChange={(v) =>
              updateSectionData('footer', (p) => ({
                ...p,
                contactInfo: { ...p.contactInfo, locations: v },
              }))
            }
          />
          <AdminInput
            label="Footer Email"
            value={footer.contactInfo.email}
            onChange={(v) =>
              updateSectionData('footer', (p) => ({
                ...p,
                contactInfo: { ...p.contactInfo, email: v, emailHref: `mailto:${v}` },
              }))
            }
          />
        </div>
      </AdminCard>
    </div>
  );
}

export function AboutJourneyTab({ data, updateSectionData, onNotify }) {
  const about = data.about;
  const education = data.education;

  const fullBioText = about.bioSegments.map((s) => s.text).join('');

  return (
    <div className="space-y-6">
      <AdminCard title="About Me & Bento Highlights" subtitle="Bio text, action buttons, and 4 highlight bento cards.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AdminInput
            label="Eyebrow"
            value={about.eyebrow}
            onChange={(v) => updateSectionData('about', (p) => ({ ...p, eyebrow: v }))}
          />
          <AdminInput
            label="Heading Prefix"
            value={about.headingPrefix}
            onChange={(v) => updateSectionData('about', (p) => ({ ...p, headingPrefix: v }))}
          />
          <AdminInput
            label="Heading Accent"
            value={about.headingAccent}
            onChange={(v) => updateSectionData('about', (p) => ({ ...p, headingAccent: v }))}
          />
        </div>

        <AdminTextarea
          className="mt-4"
          label="Biography Copy"
          rows={4}
          value={fullBioText}
          onChange={(v) =>
            updateSectionData('about', (p) => ({
              ...p,
              bioSegments: [{ text: v }],
            }))
          }
        />

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {about.miniCards.map((card, idx) => (
            <div key={idx} className="rounded-2xl border border-surface-border bg-surface-snow p-3 space-y-2">
              <AdminInput
                label={`Bento Card ${idx + 1} Title`}
                value={card.title}
                onChange={(v) => {
                  const next = [...about.miniCards];
                  next[idx] = { ...card, title: v };
                  updateSectionData('about', (p) => ({ ...p, miniCards: next }));
                }}
              />
              <AdminInput
                label="Detail"
                value={card.detail}
                onChange={(v) => {
                  const next = [...about.miniCards];
                  next[idx] = { ...card, detail: v };
                  updateSectionData('about', (p) => ({ ...p, miniCards: next }));
                }}
              />
            </div>
          ))}
        </div>
      </AdminCard>

      <AdminCard
        title="Experience & Education Timeline"
        subtitle="Add, edit, or remove academic milestones and freelance roles."
        action={
          <button
            type="button"
            onClick={() => {
              const newItem = {
                id: `milestone-${Date.now()}`,
                type: 'Freelance',
                period: '2026',
                title: 'New Milestone Title',
                institution: 'Organization / University',
                description: 'Summary of key responsibilities and achievements.',
                highlights: ['Delivered responsive production build'],
                tags: ['React', 'UI/UX'],
              };
              updateSectionData('education', (p) => ({
                ...p,
                items: [newItem, ...p.items],
              }));
              onNotify('Milestone added.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-3.5 py-1.5 font-display text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Milestone</span>
          </button>
        }
      >
        <div className="space-y-4">
          {education.items.map((item, idx) => (
            <div key={item.id || idx} className="rounded-2xl border border-surface-border bg-surface-snow p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase text-accent-electric">
                  #{idx + 1} · {item.type}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateSectionData('education', (p) => ({
                      ...p,
                      items: p.items.filter((_, i) => i !== idx),
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <AdminSelect
                  label="Type"
                  value={item.type}
                  options={['Education', 'Freelance']}
                  onChange={(v) => {
                    const next = [...education.items];
                    next[idx] = { ...item, type: v };
                    updateSectionData('education', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminInput
                  label="Period"
                  value={item.period}
                  onChange={(v) => {
                    const next = [...education.items];
                    next[idx] = { ...item, period: v };
                    updateSectionData('education', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminInput
                  label="Title"
                  className="sm:col-span-2"
                  value={item.title}
                  onChange={(v) => {
                    const next = [...education.items];
                    next[idx] = { ...item, title: v };
                    updateSectionData('education', (p) => ({ ...p, items: next }));
                  }}
                />
              </div>
              <AdminInput
                label="Institution / Company"
                value={item.institution}
                onChange={(v) => {
                  const next = [...education.items];
                  next[idx] = { ...item, institution: v };
                  updateSectionData('education', (p) => ({ ...p, items: next }));
                }}
              />
              <AdminTextarea
                label="Description"
                rows={2}
                value={item.description}
                onChange={(v) => {
                  const next = [...education.items];
                  next[idx] = { ...item, description: v };
                  updateSectionData('education', (p) => ({ ...p, items: next }));
                }}
              />
              <AdminTagEditor
                label="Tags"
                tags={item.tags || []}
                onChange={(tags) => {
                  const next = [...education.items];
                  next[idx] = { ...item, tags };
                  updateSectionData('education', (p) => ({ ...p, items: next }));
                }}
              />
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}

export function ProjectsGithubTab({ data, updateSectionData, onNotify }) {
  const projects = data.projects;
  const [expandedId, setExpandedId] = useState(projects.items[0]?.id || null);

  const updateProject = (idx, patch) => {
    updateSectionData('projects', (prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, items: next };
    });
  };

  return (
    <div className="space-y-6">
      <AdminCard
        title="Projects Portfolio"
        subtitle="Add, edit, reorder, or delete project cards and modal details."
        action={
          <button
            type="button"
            onClick={() => {
              const id = `project-${Date.now()}`;
              const nextNum = String(projects.items.length + 1).padStart(2, '0');
              const created = {
                id,
                index: nextNum,
                title: 'New Showcase Project',
                category: 'Web Apps',
                categories: ['Web Apps'],
                url: 'https://loganathanm.in',
                image: projects.items[0]?.image || '',
                description: 'Describe what this project solves and its key highlights.',
                features: ['Responsive interface', 'Fast production deployment'],
                tech: ['React', 'Tailwind CSS'],
              };
              updateSectionData('projects', (prev) => ({
                ...prev,
                items: [created, ...prev.items],
              }));
              setExpandedId(id);
              onNotify('New project added!');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-4 py-2 font-display text-xs font-semibold text-white shadow-blue-glow"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Project</span>
          </button>
        }
      >
        <div className="space-y-3">
          {projects.items.map((proj, idx) => {
            const isOpen = expandedId === proj.id;
            return (
              <div
                key={proj.id}
                className="rounded-2xl border border-surface-border bg-surface-snow overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : proj.id)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1"
                  >
                    <span className="inline-flex h-7 w-9 shrink-0 items-center justify-center rounded-lg border theme-pill-soft font-mono text-xs font-bold">
                      {proj.index}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-ink-primary truncate">
                        {proj.title}
                      </p>
                      <p className="text-xs text-ink-muted truncate">{proj.category} · {proj.url}</p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateSectionData('projects', (p) => ({
                          ...p,
                          items: moveItem(p.items, idx, -1),
                        }))
                      }
                      aria-label="Move project up"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-surface-glass text-ink-muted hover:text-accent-electric"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSectionData('projects', (p) => ({
                          ...p,
                          items: moveItem(p.items, idx, 1),
                        }))
                      }
                      aria-label="Move project down"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-surface-glass text-ink-muted hover:text-accent-electric"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateSectionData('projects', (p) => ({
                          ...p,
                          items: p.items.filter((_, i) => i !== idx),
                        }));
                        onNotify('Project removed.');
                      }}
                      aria-label="Delete project"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-surface-glass text-ink-muted hover:border-red-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen ? (
                  <div className="border-t border-surface-border/70 p-4 space-y-4 bg-surface-glass/50">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <AdminInput
                        label="Badge Index"
                        value={proj.index}
                        onChange={(v) => updateProject(idx, { index: v })}
                      />
                      <AdminInput
                        label="Project Title"
                        className="sm:col-span-2"
                        value={proj.title}
                        onChange={(v) => updateProject(idx, { title: v })}
                      />
                      <AdminSelect
                        label="Primary Category"
                        value={proj.category}
                        options={['Web Apps', 'AI', 'Tools']}
                        onChange={(v) =>
                          updateProject(idx, {
                            category: v,
                            categories: proj.categories?.includes(v)
                              ? proj.categories
                              : [v, ...(proj.categories || [])],
                          })
                        }
                      />
                    </div>

                    <AdminInput
                      label="Live Demo URL"
                      value={proj.url}
                      onChange={(v) => updateProject(idx, { url: v })}
                    />

                    <AdminImageField
                      label="Thumbnail Image"
                      value={proj.image}
                      onChange={(v) => updateProject(idx, { image: v })}
                      onNotify={onNotify}
                    />

                    <AdminTextarea
                      label="Description"
                      rows={2}
                      value={proj.description}
                      onChange={(v) => updateProject(idx, { description: v })}
                    />

                    <AdminTagEditor
                      label="Filter Categories (Web Apps / AI / Tools)"
                      tags={proj.categories || []}
                      onChange={(categories) => updateProject(idx, { categories })}
                    />

                    <AdminTagEditor
                      label="Tech Stack Tags"
                      tags={proj.tech || []}
                      onChange={(tech) => updateProject(idx, { tech })}
                    />

                    <AdminStringListEditor
                      label="Key Features"
                      items={proj.features || []}
                      onChange={(features) => updateProject(idx, { features })}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminCard title="GitHub Live Repositories Config" subtitle="Username & button labels below the projects carousel.">
          <div className="space-y-3">
            <AdminInput
              label="GitHub Username"
              value={projects.githubCta?.username}
              onChange={(v) =>
                updateSectionData('projects', (p) => ({
                  ...p,
                  githubCta: {
                    ...p.githubCta,
                    username: v,
                    profileUrl: `https://github.com/${v}`,
                    reposUrl: `https://github.com/${v}?tab=repositories`,
                    exploreUrl: `https://github.com/${v}?tab=repositories`,
                  },
                }))
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <AdminInput
                label="Repos Button Label"
                value={projects.githubCta?.reposLabel}
                onChange={(v) =>
                  updateSectionData('projects', (p) => ({
                    ...p,
                    githubCta: { ...p.githubCta, reposLabel: v },
                  }))
                }
              />
              <AdminInput
                label="Profile Button Label"
                value={projects.githubCta?.profileLabel}
                onChange={(v) =>
                  updateSectionData('projects', (p) => ({
                    ...p,
                    githubCta: { ...p.githubCta, profileLabel: v },
                  }))
                }
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard title="Visual Reel Showreel Settings" subtitle="Video source & metadata in the Client Voices split showcase.">
          <div className="space-y-3">
            <AdminInput
              label="Video URL (.mp4)"
              value={projects.showreel?.src}
              onChange={(v) =>
                updateSectionData('projects', (p) => ({
                  ...p,
                  showreel: { ...p.showreel, src: v },
                }))
              }
            />
            <AdminInput
              label="Showreel Title"
              value={projects.showreel?.title}
              onChange={(v) =>
                updateSectionData('projects', (p) => ({
                  ...p,
                  showreel: { ...p.showreel, title: v },
                }))
              }
            />
            <AdminInput
              label="Subtitle"
              value={projects.showreel?.subtitle}
              onChange={(v) =>
                updateSectionData('projects', (p) => ({
                  ...p,
                  showreel: { ...p.showreel, subtitle: v },
                }))
              }
            />
          </div>
        </AdminCard>
      </div>
    </div>
  );
}

export function SkillsCertsTab({ data, updateSectionData, onNotify }) {
  const skills = data.skills;
  const certs = data.certifications;

  return (
    <div className="space-y-6">
      <AdminCard
        title="Technical Skills"
        subtitle="Edit proficiency levels (0–100%), categories, icons, and usage details."
        action={
          <button
            type="button"
            onClick={() => {
              updateSectionData('skills', (p) => ({
                ...p,
                items: [
                  {
                    name: 'New Skill',
                    category: 'Frontend',
                    icon: 'Code2',
                    proficiency: 85,
                    usage: 'Applied across modern web builds.',
                  },
                  ...p.items,
                ],
              }));
              onNotify('Skill added.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-3.5 py-1.5 font-display text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Skill</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.items.map((skill, idx) => (
            <div key={`${skill.name}-${idx}`} className="rounded-2xl border border-surface-border bg-surface-snow p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-ink-primary">{skill.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSectionData('skills', (p) => ({
                      ...p,
                      items: p.items.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-ink-muted hover:text-red-500 transition-colors"
                  aria-label="Delete skill"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <AdminInput
                  label="Name"
                  value={skill.name}
                  onChange={(v) => {
                    const next = [...skills.items];
                    next[idx] = { ...skill, name: v };
                    updateSectionData('skills', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminSelect
                  label="Category"
                  value={skill.category}
                  options={['Frontend', 'Backend & DB', 'AI / Tools', 'Creative']}
                  onChange={(v) => {
                    const next = [...skills.items];
                    next[idx] = { ...skill, category: v };
                    updateSectionData('skills', (p) => ({ ...p, items: next }));
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 items-center">
                <AdminSelect
                  label="Icon"
                  value={skill.icon}
                  options={SKILL_ICON_OPTIONS}
                  onChange={(v) => {
                    const next = [...skills.items];
                    next[idx] = { ...skill, icon: v };
                    updateSectionData('skills', (p) => ({ ...p, items: next }));
                  }}
                />
                <div>
                  <span className="mb-1.5 flex justify-between font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <span>Proficiency</span>
                    <span className="text-accent-electric">{skill.proficiency}%</span>
                  </span>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={skill.proficiency}
                    onChange={(e) => {
                      const next = [...skills.items];
                      next[idx] = { ...skill, proficiency: Number(e.target.value) };
                      updateSectionData('skills', (p) => ({ ...p, items: next }));
                    }}
                    className="w-full accent-[#2F6BFF]"
                  />
                </div>
              </div>
              <AdminTextarea
                label="Usage Summary"
                rows={2}
                value={skill.usage}
                onChange={(v) => {
                  const next = [...skills.items];
                  next[idx] = { ...skill, usage: v };
                  updateSectionData('skills', (p) => ({ ...p, items: next }));
                }}
              />
            </div>
          ))}
        </div>
      </AdminCard>

      <AdminCard
        title="Certifications & Achievements"
        subtitle="Manage certificates, issuers, and lightbox preview images."
        action={
          <button
            type="button"
            onClick={() => {
              updateSectionData('certifications', (p) => ({
                ...p,
                items: [
                  {
                    id: `cert-${Date.now()}`,
                    title: 'New Certification',
                    issuer: 'Issuing Organization',
                    filterGroup: 'Infosys',
                    category: 'Web Development',
                    icon: 'Award',
                    thumbnail: p.items[0]?.thumbnail || '',
                    image: p.items[0]?.image || '',
                    summary: 'Key competencies validated by this certification.',
                  },
                  ...p.items,
                ],
              }));
              onNotify('Certification added.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-3.5 py-1.5 font-display text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Cert</span>
          </button>
        }
      >
        <div className="space-y-4">
          {certs.items.map((cert, idx) => (
            <div key={cert.id || idx} className="rounded-2xl border border-surface-border bg-surface-snow p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-ink-primary">{cert.title}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSectionData('certifications', (p) => ({
                      ...p,
                      items: p.items.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-ink-muted hover:text-red-500 transition-colors"
                  aria-label="Delete certification"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <AdminInput
                  label="Title"
                  className="sm:col-span-2"
                  value={cert.title}
                  onChange={(v) => {
                    const next = [...certs.items];
                    next[idx] = { ...cert, title: v };
                    updateSectionData('certifications', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminInput
                  label="Issuer"
                  value={cert.issuer}
                  onChange={(v) => {
                    const next = [...certs.items];
                    next[idx] = { ...cert, issuer: v };
                    updateSectionData('certifications', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminSelect
                  label="Filter Group"
                  value={cert.filterGroup}
                  options={['Infosys', 'Google / EC-Council', 'Hackathon']}
                  onChange={(v) => {
                    const next = [...certs.items];
                    next[idx] = { ...cert, filterGroup: v };
                    updateSectionData('certifications', (p) => ({ ...p, items: next }));
                  }}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminInput
                  label="Category Badge"
                  value={cert.category}
                  onChange={(v) => {
                    const next = [...certs.items];
                    next[idx] = { ...cert, category: v };
                    updateSectionData('certifications', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminSelect
                  label="Icon"
                  value={cert.icon}
                  options={CERT_ICON_OPTIONS}
                  onChange={(v) => {
                    const next = [...certs.items];
                    next[idx] = { ...cert, icon: v };
                    updateSectionData('certifications', (p) => ({ ...p, items: next }));
                  }}
                />
              </div>
              <AdminImageField
                label="Certificate Full Image"
                value={cert.image}
                onChange={(v) => {
                  const next = [...certs.items];
                  next[idx] = { ...cert, image: v };
                  updateSectionData('certifications', (p) => ({ ...p, items: next }));
                }}
                onNotify={onNotify}
              />
              <AdminTextarea
                label="Summary"
                rows={2}
                value={cert.summary}
                onChange={(v) => {
                  const next = [...certs.items];
                  next[idx] = { ...cert, summary: v };
                  updateSectionData('certifications', (p) => ({ ...p, items: next }));
                }}
              />
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}

export function ReviewsTab({ data, updateSectionData, onNotify }) {
  const reviews = data.reviews;

  return (
    <div className="space-y-6">
      <AdminCard title="Client Voices Header" subtitle="Eyebrow, heading, and subtitle shown above the split showcase.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AdminInput
            label="Eyebrow"
            value={reviews.eyebrow}
            onChange={(v) => updateSectionData('reviews', (p) => ({ ...p, eyebrow: v }))}
          />
          <AdminInput
            label="Heading Prefix"
            value={reviews.headingPrefix}
            onChange={(v) => updateSectionData('reviews', (p) => ({ ...p, headingPrefix: v }))}
          />
          <AdminInput
            label="Heading Accent"
            value={reviews.headingAccent}
            onChange={(v) => updateSectionData('reviews', (p) => ({ ...p, headingAccent: v }))}
          />
        </div>
        <AdminInput
          className="mt-4"
          label="Section Subtitle"
          value={reviews.description}
          onChange={(v) => updateSectionData('reviews', (p) => ({ ...p, description: v }))}
        />
      </AdminCard>

      <AdminCard
        title="Client Testimonials (LiquidDrag Deck)"
        subtitle="Add, edit, or remove client reviews rendered inside the WebGL carousel."
        action={
          <button
            type="button"
            onClick={() => {
              updateSectionData('reviews', (p) => ({
                ...p,
                items: [
                  ...p.items,
                  {
                    id: `review-${Date.now()}`,
                    name: 'New Client',
                    role: 'Founder, Company',
                    project: 'Web Application',
                    rating: 5,
                    avatar: p.items[0]?.avatar || '',
                    quote: 'Clean code, great design sense, and smooth delivery from start to finish.',
                  },
                ],
              }));
              onNotify('Client review added.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-electric px-3.5 py-1.5 font-display text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Review</span>
          </button>
        }
      >
        <div className="space-y-4">
          {reviews.items.map((rev, idx) => (
            <div key={rev.id || idx} className="rounded-2xl border border-surface-border bg-surface-snow p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-ink-primary">{rev.name}</span>
                  <span className="inline-flex items-center gap-0.5 text-accent-electric text-xs font-semibold">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {rev.rating}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateSectionData('reviews', (p) => ({
                      ...p,
                      items: p.items.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-ink-muted hover:text-red-500 transition-colors"
                  aria-label="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <AdminInput
                  label="Client Name"
                  value={rev.name}
                  onChange={(v) => {
                    const next = [...reviews.items];
                    next[idx] = { ...rev, name: v };
                    updateSectionData('reviews', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminInput
                  label="Role / Title"
                  value={rev.role}
                  onChange={(v) => {
                    const next = [...reviews.items];
                    next[idx] = { ...rev, role: v };
                    updateSectionData('reviews', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminInput
                  label="Project Name"
                  value={rev.project}
                  onChange={(v) => {
                    const next = [...reviews.items];
                    next[idx] = { ...rev, project: v };
                    updateSectionData('reviews', (p) => ({ ...p, items: next }));
                  }}
                />
                <AdminSelect
                  label="Rating"
                  value={String(rev.rating ?? 5)}
                  options={['5', '4', '3']}
                  onChange={(v) => {
                    const next = [...reviews.items];
                    next[idx] = { ...rev, rating: Number(v) };
                    updateSectionData('reviews', (p) => ({ ...p, items: next }));
                  }}
                />
              </div>
              <AdminImageField
                label="Client Avatar"
                value={rev.avatar}
                onChange={(v) => {
                  const next = [...reviews.items];
                  next[idx] = { ...rev, avatar: v };
                  updateSectionData('reviews', (p) => ({ ...p, items: next }));
                }}
                onNotify={onNotify}
              />
              <AdminTextarea
                label="Testimonial Quote"
                rows={2}
                value={rev.quote}
                onChange={(v) => {
                  const next = [...reviews.items];
                  next[idx] = { ...rev, quote: v };
                  updateSectionData('reviews', (p) => ({ ...p, items: next }));
                }}
              />
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}

export function ThemeSettingsTab({
  data,
  settings,
  updateSettings,
  updateAdminCredentials,
  isDark,
  onToggleTheme,
  onExportJson,
  onResetAll,
  onNotify,
}) {
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPin, setNewPin] = useState('');

  const downloadSourceJson = () => {
    const clean = JSON.stringify(data, null, 2);
    const blob = new Blob([`export const portfolioData = ${clean};\n`], {
      type: 'application/javascript',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.custom.js';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported data.custom.js!');
  };

  return (
    <div className="space-y-6">
      <AdminCard
        title="Theme & Color Palette Studio"
        subtitle="Switch Light/Dark editorial surfaces and live accent color across the entire site."
      >
        <div className="mb-5">
          <AdminToggle
            label="Dark Sapphire Mode"
            description="Toggle between Light Blue Aurora and Midnight Sapphire Dark theme."
            checked={isDark}
            onChange={() => onToggleTheme?.()}
          />
        </div>

        <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Accent Color Presets
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ACCENT_PRESETS.map((preset) => {
            const active = settings.accentPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  updateSettings((p) => ({ ...p, accentPreset: preset.id }));
                  onNotify(`Theme set to ${preset.label}`);
                }}
                className={`relative flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? 'border-accent-electric bg-surface-ice shadow-glass'
                    : 'border-surface-border bg-surface-snow hover:border-accent-electric/50'
                }`}
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-sm"
                  style={{ backgroundColor: preset.electric }}
                >
                  {active ? <Check className="h-4 w-4" /> : null}
                </span>
                <span className="font-display text-xs font-bold text-ink-primary">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-surface-border bg-surface-snow p-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="color"
              value={settings.customAccent || '#2F6BFF'}
              onChange={(e) =>
                updateSettings((p) => ({
                  ...p,
                  accentPreset: 'custom',
                  customAccent: e.target.value,
                }))
              }
              className="h-10 w-12 cursor-pointer rounded-lg border border-surface-border bg-transparent"
            />
            <div>
              <p className="font-display text-sm font-bold text-ink-primary">Custom Hex Accent</p>
              <p className="font-mono text-xs text-ink-muted">{settings.customAccent || '#2F6BFF'}</p>
            </div>
          </label>
        </div>
      </AdminCard>

      <AdminCard title="Visual Effects & Performance" subtitle="Toggle ambient WebGL particles and section layouts.">
        <AdminToggle
          label="Hero WebGL Particle Canvas"
          description="Interactive 3D particle network behind the hero section."
          checked={settings.heroParticles ?? true}
          onChange={(val) => updateSettings((p) => ({ ...p, heroParticles: val }))}
        />
      </AdminCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminCard
          title="Update Admin Credentials"
          subtitle="Credentials are stored strictly as SHA-256 hashes — leave any field blank to keep current."
        >
          <div className="space-y-3">
            <AdminInput
              label="New Admin Email"
              type="email"
              value={newEmail}
              onChange={setNewEmail}
              placeholder="Leave blank to keep current"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminInput
                label="New Password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="New password"
              />
              <AdminInput
                label="New Secure Code"
                type="password"
                value={newPin}
                onChange={setNewPin}
                placeholder="New security code"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newEmail.trim() && !newPassword.trim() && !newPin.trim()) {
                  onNotify?.('Enter at least one credential field to update.', 'warn');
                  return;
                }
                updateAdminCredentials?.({
                  email: newEmail,
                  password: newPassword,
                  pin: newPin,
                });
                setNewEmail('');
                setNewPassword('');
                setNewPin('');
                onNotify?.('Admin credentials updated & hashed!');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-electric px-4 py-2.5 font-display text-xs font-semibold text-white shadow-blue-glow"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Save Credentials</span>
            </button>
          </div>
        </AdminCard>

        <AdminCard title="Developer Export & Reset" subtitle="Download JSON backup, JS module, or reset everything.">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-border bg-surface-snow px-3.5 py-2.5 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric"
            >
              <Download className="h-3.5 w-3.5 text-accent-electric" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={downloadSourceJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-border bg-surface-snow px-3.5 py-2.5 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric"
            >
              <Layers className="h-3.5 w-3.5 text-accent-electric" />
              <span>Export data.custom.js</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all portfolio customizations to factory defaults?')) {
                  onResetAll();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 dark:border-red-500/35 dark:bg-red-950/30 px-3.5 py-2.5 font-display text-xs font-semibold text-red-600 dark:text-red-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
