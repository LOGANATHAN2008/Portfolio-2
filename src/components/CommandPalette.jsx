import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Compass,
  Copy,
  Download,
  Eye,
  GraduationCap,
  Home,
  Layers,
  Mail,
  MessageCircle,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

/**
 * Spotlight-style Quick Navigation & Actions Command Palette (Ctrl+K / Cmd+K / "/"):
 * - Jump smoothly to any section (firing NavigationBeam)
 * - Launch any live portfolio project in a new tab
 * - Switch Light/Dark mode, Copy Email/Phone, Download Resume, or Open WhatsApp
 */
export default function CommandPalette({
  isOpen,
  onClose,
  isDark = false,
  onToggleTheme,
  onNavigate,
  onOpenResume,
}) {
  const { data: portfolioData } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedKey, setCopiedKey] = useState(null);

  const commands = useMemo(() => {
    const sections = [
      { id: 'nav-home', group: 'Navigate', label: 'Home', hint: 'Hero & Stats', Icon: Home, action: (el) => onNavigate?.('home', el) },
      { id: 'nav-about', group: 'Navigate', label: 'About Me', hint: 'Bio & Profile Card', Icon: User, action: (el) => onNavigate?.('about', el) },
      { id: 'nav-education', group: 'Navigate', label: 'Experience & Education', hint: 'Timeline', Icon: GraduationCap, action: (el) => onNavigate?.('education', el) },
      { id: 'nav-projects', group: 'Navigate', label: 'Selected Work & Projects', hint: '9 Live Launches', Icon: Briefcase, action: (el) => onNavigate?.('projects', el) },
      { id: 'nav-skills', group: 'Navigate', label: 'Technical Skills', hint: '14 Tools & Stack', Icon: Layers, action: (el) => onNavigate?.('skills', el) },
      { id: 'nav-certs', group: 'Navigate', label: 'Certifications', hint: 'Infosys · Google · EC-Council · DSU', Icon: Award, action: (el) => onNavigate?.('certifications', el) },
      { id: 'nav-reviews', group: 'Navigate', label: 'Client Reviews', hint: 'LiquidDrag Showcase', Icon: Sparkles, action: (el) => onNavigate?.('reviews', el) },
      { id: 'nav-contact', group: 'Navigate', label: 'Contact & Collaborate', hint: 'Form & WhatsApp Sling', Icon: Mail, action: (el) => onNavigate?.('contact', el) },
    ];

    const quickActions = [
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Toggle White/Blue or Midnight Theme',
        Icon: isDark ? Sun : Moon,
        keepOpen: true,
        action: () => onToggleTheme?.(),
      },
      {
        id: 'act-view-resume',
        group: 'Quick Actions',
        label: 'View Resume',
        hint: 'Preview PDF without downloading',
        Icon: Eye,
        action: () => onOpenResume?.(),
      },
      {
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Download Resume',
        hint: portfolioData.brand.resumeFilename,
        Icon: Download,
        action: () => {
          const a = document.createElement('a');
          a.href = portfolioData.brand.resumeUrl;
          a.download = portfolioData.brand.resumeFilename;
          a.click();
        },
      },
      {
        id: 'act-email',
        group: 'Quick Actions',
        label: 'Copy Contact Email',
        hint:
          portfolioData.contact.cards.find((c) => c.id === 'email')?.value ||
          'loganathan082008@gmail.com',
        Icon: Copy,
        copyValue:
          portfolioData.contact.cards.find((c) => c.id === 'email')?.value ||
          'loganathan082008@gmail.com',
        keepOpen: true,
      },
      {
        id: 'act-whatsapp',
        group: 'Quick Actions',
        label: 'Open WhatsApp Chat',
        hint: '+91 7010123479',
        Icon: MessageCircle,
        action: () => window.open(portfolioData.contact.whatsappUrl, '_blank', 'noopener,noreferrer'),
      },
    ];

    const projectLinks = portfolioData.projects.items.map((proj) => ({
      id: `proj-${proj.id}`,
      group: 'Live Projects',
      label: proj.title,
      hint: `${proj.category} · ${proj.url.replace(/^https?:\/\//, '')}`,
      Icon: Compass,
      external: true,
      action: () => window.open(proj.url, '_blank', 'noopener,noreferrer'),
    }));

    return [...sections, ...quickActions, ...projectLinks];
  }, [isDark, onNavigate, onToggleTheme, onOpenResume, portfolioData]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.hint.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setCopiedKey(null);
      return;
    }

    const focusId = requestAnimationFrame(() => inputRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      cancelAnimationFrame(focusId);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeCommand = useCallback(
    (cmd, triggerEl) => {
      if (!cmd) return;
      if (cmd.copyValue) {
        navigator?.clipboard?.writeText(cmd.copyValue).catch(() => {});
        setCopiedKey(cmd.id);
        setTimeout(() => {
          setCopiedKey((cur) => (cur === cmd.id ? null : cur));
        }, 1500);
        return;
      }

      cmd.action?.(triggerEl);
      if (!cmd.keepOpen) {
        onClose?.();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        executeCommand(filtered[selectedIndex], inputRef.current);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, selectedIndex, onClose, executeCommand]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
          className="fixed inset-0 z-[130] flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
        >
          {/* Scrim Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#040B20]/45 backdrop-blur-sm"
          />

          {/* Glass Dialog Shell */}
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: -12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: -8 }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="theme-command-dialog relative z-10 w-full max-w-xl overflow-hidden rounded-[26px] border backdrop-blur-2xl"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-surface-border px-4 sm:px-5 py-3.5">
              <Search className="h-4 w-4 text-accent-electric shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections, projects, or actions..."
                className="w-full bg-transparent font-sans text-sm sm:text-base text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close palette"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border theme-nav-icon-btn cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Filtered Results List */}
            <div
              data-lenis-prevent
              className="max-h-[54vh] overflow-y-auto p-2.5 space-y-1"
            >
              {filtered.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-display text-sm font-semibold text-ink-primary">
                    No matching commands
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Try searching &ldquo;Projects&rdquo;, &ldquo;React&rdquo;, or &ldquo;Resume&rdquo;
                  </p>
                </div>
              ) : (
                filtered.map((cmd, idx) => {
                  const isActive = idx === selectedIndex;
                  const CmdIcon = copiedKey === cmd.id ? Check : cmd.Icon;
                  const showGroupHeader = idx === 0 || filtered[idx - 1].group !== cmd.group;

                  return (
                    <div key={cmd.id}>
                      {showGroupHeader ? (
                        <p className="px-3 pt-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
                          {cmd.group}
                        </p>
                      ) : null}

                      <button
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={(e) => executeCommand(cmd, e.currentTarget)}
                        className={`relative flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isActive ? 'text-white' : 'text-ink-primary hover:text-ink-primary'
                        }`}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="command-active-row"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 460, damping: 32 }
                            }
                            className="pointer-events-none absolute inset-0 rounded-xl bg-editorial-gradient shadow-blue-glow -z-10"
                          />
                        ) : null}

                        <div className="relative z-10 flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              isActive
                                ? 'border-white/25 bg-white/15 text-white'
                                : 'border-surface-border bg-surface-ice text-accent-electric'
                            }`}
                          >
                            <CmdIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-semibold">
                              {copiedKey === cmd.id ? 'Copied to clipboard!' : cmd.label}
                            </p>
                            <p
                              className={`truncate text-xs ${
                                isActive ? 'text-white/80' : 'text-ink-muted'
                              }`}
                            >
                              {cmd.hint}
                            </p>
                          </div>
                        </div>

                        {cmd.external ? (
                          <ArrowUpRight
                            className={`relative z-10 h-4 w-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-ink-muted'
                            }`}
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between gap-3 border-t border-surface-border px-4 py-2.5 text-[11px] text-ink-muted">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border theme-command-kbd px-1.5 py-0.5 font-mono text-[10px] font-bold">
                    ↑↓
                  </kbd>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border theme-command-kbd px-1.5 py-0.5 font-mono text-[10px] font-bold">
                    ↵
                  </kbd>
                  <span>Select</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border theme-command-kbd px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  Esc
                </kbd>
                <span>Close</span>
              </span>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
