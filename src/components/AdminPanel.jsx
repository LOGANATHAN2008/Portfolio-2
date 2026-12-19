import { Component, useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LayoutDashboard,
  Lock,
  Mail,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Palette,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import ThemeToggle from './ThemeToggle';
import {
  AboutJourneyTab,
  BrandHeroTab,
  DashboardTab,
  ProjectsGithubTab,
  ReviewsTab,
  SkillsCertsTab,
  SocialContactTab,
  ThemeSettingsTab,
} from './admin/AdminEditors';
import {
  AnnouncementFestivalTab,
  MaintenanceFeaturesTab,
} from './admin/AdminExtraEditors';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'announcements', label: 'Announcements & Festival', icon: Megaphone },
  { id: 'maintenance', label: 'Maintenance & Features', icon: Wrench },
  { id: 'brand', label: 'Brand & Hero', icon: Sparkles },
  { id: 'socials', label: 'Social & Contact', icon: Globe },
  { id: 'about', label: 'About & Journey', icon: User },
  { id: 'projects', label: 'Projects & GitHub', icon: Briefcase },
  { id: 'skills', label: 'Skills & Certs', icon: Award },
  { id: 'reviews', label: 'Client Voices', icon: MessageSquareQuote },
  { id: 'theme', label: 'Theme & Settings', icon: Palette },
];

/**
 * Error boundary ensuring Admin Studio never renders a blank screen on malformed saved data.
 */
class AdminErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error in Admin Studio.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-3xl border border-surface-border glass-card-strong p-6 text-center space-y-4">
            <h2 className="font-display text-xl font-bold text-ink-primary">
              Admin Studio Recovery
            </h2>
            <p className="text-sm text-ink-muted">{this.state.message}</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.props.onReset?.();
                  this.setState({ hasError: false, message: '' });
                }}
                className="rounded-xl bg-editorial-gradient px-4 py-2 font-display text-xs font-semibold text-white"
              >
                Reset Saved Config
              </button>
              <button
                type="button"
                onClick={this.props.onClose}
                className="rounded-xl border border-surface-border bg-surface-snow px-4 py-2 font-display text-xs font-semibold text-ink-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LOCKOUT_STORAGE_KEY = 'loga-ml-admin-lockout';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes

function readLockoutState() {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    const lockedUntil = Number(parsed?.lockedUntil) || 0;
    const attempts = Number(parsed?.attempts) || 0;
    if (lockedUntil && Date.now() >= lockedUntil) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      return { attempts: 0, lockedUntil: 0 };
    }
    return { attempts, lockedUntil };
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

function writeLockoutState(attempts, lockedUntil) {
  try {
    if (!attempts && !lockedUntil) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
    } else {
      localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify({ attempts, lockedUntil }));
    }
  } catch {
    // Ignore storage errors
  }
}

function formatCountdown(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Full-Screen Premium Admin Studio (Portaled to document.body):
 * - Protected by 3-field SHA-256 authentication gate with persistent 5-minute lockout after 5 wrong attempts
 * - Live real-time customization for every section, project, skill, cert, review, social link, PDF resume & theme
 * - Persists automatically to localStorage + Vite Live Sync (SSE) across all open Chrome profiles/tabs
 */
export default function AdminPanel({ isOpen, onClose, isDark, onToggleTheme }) {
  const prefersReduced = useReducedMotion();
  const {
    data,
    settings,
    isUnlocked,
    liveSyncStatus,
    updateSectionData,
    updateSettings,
    unlockAdmin,
    updateAdminCredentials,
    lockAdmin,
    resetAll,
    importBackup,
    exportBackup,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(() => readLockoutState().attempts);
  const [cooldownUntil, setCooldownUntil] = useState(() => readLockoutState().lockedUntil);
  const [cooldownSeconds, setCooldownSeconds] = useState(() => {
    const until = readLockoutState().lockedUntil;
    return until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0;
  });
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, tone = 'ok') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleExportJson = useCallback(() => {
    const payload = exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loga-ml-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON downloaded!');
  }, [exportBackup, notify]);

  useEffect(() => {
    if (!cooldownUntil) {
      setCooldownSeconds(0);
      return undefined;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownSeconds(remaining);
      if (remaining === 0) {
        setCooldownUntil(0);
        setFailedAttempts(0);
        setAuthError('');
        writeLockoutState(0, 0);
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [cooldownUntil]);

  const handleUnlockSubmit = (e) => {
    e.preventDefault();
    if (cooldownSeconds > 0 || (cooldownUntil && Date.now() < cooldownUntil)) return;

    if (
      unlockAdmin({
        email: emailInput,
        password: passwordInput,
        pin: pinInput,
      })
    ) {
      setAuthError('');
      setFailedAttempts(0);
      setCooldownUntil(0);
      setCooldownSeconds(0);
      writeLockoutState(0, 0);
      setEmailInput('');
      setPasswordInput('');
      setPinInput('');
      setShowPassword(false);
      setShowPin(false);
      notify('Admin Studio unlocked.');
    } else {
      const nextFails = failedAttempts + 1;
      if (nextFails >= MAX_FAILED_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_DURATION_MS;
        setFailedAttempts(nextFails);
        setCooldownUntil(until);
        setCooldownSeconds(Math.ceil(LOCKOUT_DURATION_MS / 1000));
        writeLockoutState(nextFails, until);
        setAuthError('Too many failed attempts. Locked for 5 minutes.');
      } else {
        const left = MAX_FAILED_ATTEMPTS - nextFails;
        setFailedAttempts(nextFails);
        writeLockoutState(nextFails, 0);
        setAuthError(
          `Invalid credentials. ${left} ${left === 1 ? 'attempt' : 'attempts'} remaining.`
        );
      }
    }
  };

  if (typeof document === 'undefined' || !isOpen) return null;

  const currentTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Loga ML Portfolio Admin Studio"
      data-lenis-prevent
      className="fixed inset-0 z-[140] flex h-[100dvh] w-screen flex-col theme-screen-bg overflow-hidden"
    >
      <AdminErrorBoundary onReset={resetAll} onClose={onClose}>
          {/* Ambient Aurora Backdrop */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
            <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#2F6BFF]/15 blur-[120px]" />
            <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#38BDF8]/15 blur-[120px]" />
          </div>

          {!isUnlocked ? (
            /* Private 3-Field Secure Authentication Gate (No public hints or quick-unlock) */
            <div className="relative flex flex-1 items-center justify-center p-5 overflow-y-auto">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to portfolio"
                className="fixed top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-surface-glass text-ink-primary hover:bg-accent-electric hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 18 }}
                animate={
                  authError
                    ? { x: [-8, 8, -6, 6, 0], opacity: 1, scale: 1, y: 0 }
                    : { x: 0, opacity: 1, scale: 1, y: 0 }
                }
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md rounded-[28px] border border-surface-border glass-card-strong p-7 sm:p-8 shadow-glass-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border theme-pill-eyebrow px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Restricted Access</span>
                  </span>
                  <ThemeToggle isDark={isDark} onToggle={onToggleTheme} prefersReduced={prefersReduced} />
                </div>

                <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-editorial-gradient text-white shadow-blue-glow">
                  <Lock className="h-6 w-6" />
                </div>

                <h1 className="mt-5 font-display text-2xl font-bold text-ink-primary">
                  Admin Authentication
                </h1>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Verify your admin email, password, and security code to continue.
                </p>

                <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4" autoComplete="off">
                  <div>
                    <label
                      htmlFor="admin-auth-email"
                      className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Admin Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                      <input
                        id="admin-auth-email"
                        type="email"
                        required
                        autoFocus
                        disabled={cooldownSeconds > 0}
                        autoComplete="off"
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        placeholder="Enter admin email"
                        className="w-full rounded-xl border pl-10 pr-4 py-3 text-sm theme-input outline-none disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-auth-password"
                      className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                      <input
                        id="admin-auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        disabled={cooldownSeconds > 0}
                        autoComplete="new-password"
                        value={passwordInput}
                        onChange={(e) => {
                          setPasswordInput(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        placeholder="Enter password"
                        className="w-full rounded-xl border pl-10 pr-11 py-3 text-sm theme-input outline-none disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-auth-pin"
                      className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Secure Password
                    </label>
                    <div className="relative">
                      <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                      <input
                        id="admin-auth-pin"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        required
                        disabled={cooldownSeconds > 0}
                        autoComplete="one-time-code"
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        placeholder="Enter security code"
                        className="w-full rounded-xl border pl-10 pr-11 py-3 text-sm font-mono tracking-widest theme-input outline-none disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((v) => !v)}
                        aria-label={showPin ? 'Hide security code' : 'Show security code'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary transition-colors"
                      >
                        {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {cooldownSeconds > 0 || authError ? (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-500 tabular-nums"
                    >
                      {cooldownSeconds > 0
                        ? `5 failed attempts. Locked for 5 minutes — wait ${formatCountdown(cooldownSeconds)}.`
                        : authError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={cooldownSeconds > 0}
                    className="w-full rounded-xl bg-editorial-gradient py-3 font-display text-sm font-semibold text-white shadow-blue-glow hover:opacity-95 disabled:opacity-60 transition-opacity tabular-nums"
                  >
                    {cooldownSeconds > 0
                      ? `Locked — Wait ${formatCountdown(cooldownSeconds)}`
                      : 'Verify & Unlock'}
                  </button>
                </form>
              </motion.div>
            </div>
          ) : (
            /* Authenticated Admin Studio Workspace */
            <div className="flex h-full w-full overflow-hidden">
              {/* Desktop Sidebar */}
              <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-surface-border bg-surface-glass/80 backdrop-blur-2xl p-5">
                <div>
                  <div className="flex items-center gap-3 pb-5 border-b border-surface-border/70">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-editorial-gradient text-white shadow-blue-glow font-display font-extrabold text-sm">
                      LM
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-ink-primary truncate">
                        {data.brand.shortBrand} Studio
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-accent-electric">
                        Live Customizer
                      </p>
                    </div>
                  </div>

                  <nav aria-label="Admin Sections" className="mt-5 space-y-1">
                    {TABS.map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left font-display text-sm font-semibold transition-all ${
                            active
                              ? 'bg-editorial-gradient text-white shadow-blue-glow'
                              : 'text-ink-body hover:bg-surface-ice hover:text-ink-primary'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-surface-border/70">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-snow px-3.5 py-2.5 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-accent-electric" />
                    <span>View Live Portfolio</span>
                  </button>
                  <button
                    type="button"
                    onClick={lockAdmin}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-transparent px-3.5 py-2 font-mono text-[11px] font-semibold text-ink-muted hover:text-ink-primary transition-colors"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Lock Studio</span>
                  </button>
                </div>
              </aside>

              {/* Main Workspace Area */}
              <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
                {/* Top Studio Toolbar */}
                <header className="flex shrink-0 items-center justify-between gap-3 border-b border-surface-border bg-surface-glass/85 px-4 py-3 sm:px-6 backdrop-blur-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileNavOpen((p) => !p)}
                      aria-label="Toggle admin menu"
                      className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-surface-snow text-ink-primary"
                    >
                      <Menu className="h-4 w-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="font-display text-base sm:text-lg font-bold text-ink-primary truncate">
                        {currentTabMeta.label}
                      </h2>
                      <p className="hidden sm:block text-xs text-ink-muted">
                        Changes sync live to your portfolio and auto-save locally
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        {liveSyncStatus === 'live' ? (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        ) : null}
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                      <span>{liveSyncStatus === 'live' ? 'Real-Time Sync Live' : 'Auto-Saved'}</span>
                    </span>

                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-snow px-3.5 py-1.5 font-display text-xs font-semibold text-ink-primary hover:border-accent-electric transition-colors"
                    >
                      <Download className="h-3.5 w-3.5 text-accent-electric" />
                      <span>Export</span>
                    </button>

                    <ThemeToggle isDark={isDark} onToggle={onToggleTheme} prefersReduced={prefersReduced} />

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Exit Admin Studio"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-surface-border bg-surface-ice text-ink-primary hover:bg-accent-electric hover:text-white transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </header>

                {/* Mobile Horizontal Tab Strip */}
                <div
                  className={`lg:hidden border-b border-surface-border bg-surface-glass px-4 py-2.5 overflow-x-auto no-scrollbar ${
                    mobileNavOpen ? 'block' : 'flex'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {TABS.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(tab.id);
                            setMobileNavOpen(false);
                          }}
                          className={`shrink-0 rounded-full px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-editorial-gradient text-white'
                              : 'border border-surface-border bg-surface-snow text-ink-body'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scrollable Editor Content */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                  <div className="mx-auto max-w-5xl pb-12">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTab}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                      >
                        {activeTab === 'dashboard' ? (
                          <DashboardTab
                            data={data}
                            settings={settings}
                            updateSettings={updateSettings}
                            onNavigateTab={setActiveTab}
                            onExportJson={handleExportJson}
                            onImportJson={importBackup}
                            onResetAll={() => {
                              resetAll();
                              notify('Restored factory defaults.');
                            }}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'announcements' ? (
                          <AnnouncementFestivalTab
                            settings={settings}
                            updateSettings={updateSettings}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'maintenance' ? (
                          <MaintenanceFeaturesTab
                            settings={settings}
                            updateSettings={updateSettings}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'brand' ? (
                          <BrandHeroTab
                            data={data}
                            updateSectionData={updateSectionData}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'socials' ? (
                          <SocialContactTab
                            data={data}
                            updateSectionData={updateSectionData}
                          />
                        ) : null}

                        {activeTab === 'about' ? (
                          <AboutJourneyTab
                            data={data}
                            updateSectionData={updateSectionData}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'projects' ? (
                          <ProjectsGithubTab
                            data={data}
                            updateSectionData={updateSectionData}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'skills' ? (
                          <SkillsCertsTab
                            data={data}
                            updateSectionData={updateSectionData}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'reviews' ? (
                          <ReviewsTab
                            data={data}
                            updateSectionData={updateSectionData}
                            onNotify={notify}
                          />
                        ) : null}

                        {activeTab === 'theme' ? (
                          <ThemeSettingsTab
                            data={data}
                            settings={settings}
                            updateSettings={updateSettings}
                            updateAdminCredentials={updateAdminCredentials}
                            isDark={isDark}
                            onToggleTheme={onToggleTheme}
                            onExportJson={handleExportJson}
                            onResetAll={() => {
                              resetAll();
                              notify('Restored factory defaults.');
                            }}
                            onNotify={notify}
                          />
                        ) : null}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </main>
              </div>
            </div>
          )}

          {/* Floating Toast Notification */}
          <AnimatePresence>
            {toast ? (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.94 }}
                className={`fixed bottom-5 right-5 z-[150] flex items-center gap-2 rounded-full px-4 py-2.5 font-display text-xs font-semibold shadow-glass-hover ${
                  toast.tone === 'warn'
                    ? 'bg-amber-500 text-white'
                    : 'bg-editorial-gradient text-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toast.message}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
      </AdminErrorBoundary>
    </div>,
    document.body
  );
}
