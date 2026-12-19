import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { portfolioData as defaultPortfolioData } from '../data/data';
import {
  DEFAULT_ADMIN_AUTH,
  hashAdminCredential,
  verifyAdminCredentials,
} from '../utils/adminAuth';

export const DATA_STORAGE_KEY = 'loga-ml-admin-data-v1';
export const SETTINGS_STORAGE_KEY = 'loga-ml-admin-settings-v1';
const SESSION_UNLOCK_KEY = 'loga-ml-admin-unlocked';

export const ACCENT_PRESETS = [
  {
    id: 'sapphire',
    label: 'Sapphire Blue',
    electric: '#2F6BFF',
    royal: '#1D4ED8',
    navy: '#0A1B4D',
    sky: '#BFD9FF',
    glow: 'rgba(47, 107, 255, 0.36)',
  },
  {
    id: 'cyan',
    label: 'Cyber Cyan',
    electric: '#06B6D4',
    royal: '#0284C7',
    navy: '#082F49',
    sky: '#BAE6FD',
    glow: 'rgba(6, 182, 212, 0.36)',
  },
  {
    id: 'violet',
    label: 'Royal Violet',
    electric: '#7C3AED',
    royal: '#5B21B6',
    navy: '#2E1065',
    sky: '#DDD6FE',
    glow: 'rgba(124, 58, 237, 0.36)',
  },
  {
    id: 'emerald',
    label: 'Emerald Pulse',
    electric: '#10B981',
    royal: '#047857',
    navy: '#064E3B',
    sky: '#A7F3D0',
    glow: 'rgba(16, 185, 129, 0.36)',
  },
  {
    id: 'rose',
    label: 'Crimson Rose',
    electric: '#F43F5E',
    royal: '#BE123C',
    navy: '#4C0519',
    sky: '#FECDD3',
    glow: 'rgba(244, 63, 94, 0.36)',
  },
  {
    id: 'amber',
    label: 'Solar Amber',
    electric: '#F59E0B',
    royal: '#B45309',
    navy: '#451A03',
    sky: '#FDE68A',
    glow: 'rgba(245, 158, 11, 0.36)',
  },
];

export const FESTIVAL_PRESETS = [
  {
    id: 'diwali',
    label: 'Diwali',
    emoji: '🪔',
    greeting: 'Happy Diwali! Wishing you light, innovation & prosperity.',
    effect: 'sparkles',
    electric: '#F59E0B',
    royal: '#D97706',
    navy: '#451A03',
    sky: '#FDE68A',
    colors: ['#F59E0B', '#FBBF24', '#F97316', '#FDE68A'],
  },
  {
    id: 'pongal',
    label: 'Pongal',
    emoji: '🌾',
    greeting: 'Iniya Pongal Nalvazhthukkal! Celebrating harvest & new beginnings.',
    effect: 'petals',
    electric: '#10B981',
    royal: '#059669',
    navy: '#064E3B',
    sky: '#A7F3D0',
    colors: ['#10B981', '#F59E0B', '#34D399', '#FDE68A'],
  },
  {
    id: 'puthandu',
    label: 'Tamil New Year',
    emoji: '🌺',
    greeting: 'Iniya Tamil Puthandu Nalvazhthukkal! Wishing joy, growth & success.',
    effect: 'petals',
    electric: '#EA580C',
    royal: '#C2410C',
    navy: '#431407',
    sky: '#FED7AA',
    colors: ['#F97316', '#FBBF24', '#FB7185', '#FDE68A'],
  },
  {
    id: 'christmas',
    label: 'Christmas',
    emoji: '❄️',
    greeting: 'Merry Christmas! Warm wishes for joy, peace & creative magic.',
    effect: 'snow',
    electric: '#E11D48',
    royal: '#BE123C',
    navy: '#4C0519',
    sky: '#FECDD3',
    colors: ['#FFFFFF', '#BAE6FD', '#E0F2FE', '#93C5FD'],
  },
  {
    id: 'newyear',
    label: 'New Year',
    emoji: '✨',
    greeting: 'Happy New Year! Ready to build bold digital products together.',
    effect: 'confetti',
    electric: '#7C3AED',
    royal: '#5B21B6',
    navy: '#2E1065',
    sky: '#DDD6FE',
    colors: ['#2F6BFF', '#38BDF8', '#A855F7', '#FBBF24'],
  },
  {
    id: 'holi',
    label: 'Holi',
    emoji: '🎨',
    greeting: 'Happy Holi! Wishing you vibrant colors & boundless creativity.',
    effect: 'confetti',
    electric: '#EC4899',
    royal: '#BE185D',
    navy: '#500724',
    sky: '#FBCFE8',
    colors: ['#EC4899', '#8B5CF6', '#06B6D4', '#F59E0B', '#10B981'],
  },
  {
    id: 'onam',
    label: 'Onam',
    emoji: '🌼',
    greeting: 'Happy Onam! Wishing abundance, harmony & festive cheer.',
    effect: 'petals',
    electric: '#EAB308',
    royal: '#CA8A04',
    navy: '#422006',
    sky: '#FEF08A',
    colors: ['#FACC15', '#F97316', '#FFFFFF', '#22C55E'],
  },
  {
    id: 'navratri',
    label: 'Navratri',
    emoji: '🔱',
    greeting: 'Happy Navratri & Dussehra! Celebrating strength, wisdom & triumph.',
    effect: 'sparkles',
    electric: '#DC2626',
    royal: '#B91C1C',
    navy: '#450A0A',
    sky: '#FECACA',
    colors: ['#EF4444', '#F59E0B', '#FBBF24', '#FCA5A5'],
  },
  {
    id: 'ganesh',
    label: 'Vinayagar Chaturthi',
    emoji: '🐘',
    greeting: 'Happy Vinayagar Chaturthi! Wishing wisdom, clarity & new beginnings.',
    effect: 'petals',
    electric: '#F97316',
    royal: '#EA580C',
    navy: '#431407',
    sky: '#FFEDD5',
    colors: ['#FB923C', '#FBBF24', '#F43F5E', '#FDE68A'],
  },
  {
    id: 'ayudha',
    label: 'Ayudha Pooja',
    emoji: '🛠️',
    greeting: 'Happy Ayudha Pooja! Honoring craft, code & tools of creation.',
    effect: 'sparkles',
    electric: '#D97706',
    royal: '#B45309',
    navy: '#451A03',
    sky: '#FDE68A',
    colors: ['#F59E0B', '#FBBF24', '#38BDF8', '#FFFFFF'],
  },
  {
    id: 'independence',
    label: 'Independence Day',
    emoji: '🎆',
    greeting: 'Happy Independence Day! Proudly crafting from India.',
    effect: 'petals',
    electric: '#F97316',
    royal: '#047857',
    navy: '#0A1B4D',
    sky: '#FED7AA',
    colors: ['#F97316', '#FFFFFF', '#16A34A'],
  },
  {
    id: 'republic',
    label: 'Republic Day',
    emoji: '🏅',
    greeting: 'Happy Republic Day! Celebrating unity, progress & innovation.',
    effect: 'confetti',
    electric: '#2563EB',
    royal: '#1D4ED8',
    navy: '#0A1B4D',
    sky: '#BFDBFE',
    colors: ['#F97316', '#FFFFFF', '#16A34A', '#2563EB'],
  },
  {
    id: 'eid',
    label: 'Eid Mubarak',
    emoji: '🌙',
    greeting: 'Eid Mubarak! Wishing peace, joy & blessings to you and yours.',
    effect: 'sparkles',
    electric: '#0D9488',
    royal: '#0F766E',
    navy: '#134E4A',
    sky: '#99F6E4',
    colors: ['#14B8A6', '#FBBF24', '#99F6E4', '#FFFFFF'],
  },
  {
    id: 'valentine',
    label: 'Valentine Week',
    emoji: '💖',
    greeting: 'Crafted with love & pixel-level care — happy celebrations!',
    effect: 'petals',
    electric: '#F43F5E',
    royal: '#E11D48',
    navy: '#4C0519',
    sky: '#FECDD3',
    colors: ['#FB7185', '#F43F5E', '#FDA4AF', '#FFFFFF'],
  },
  {
    id: 'halloween',
    label: 'Halloween',
    emoji: '🎃',
    greeting: 'Happy Halloween! Spooky smooth animations & midnight builds.',
    effect: 'sparkles',
    electric: '#F97316',
    royal: '#7C3AED',
    navy: '#1E1B4B',
    sky: '#DDD6FE',
    colors: ['#F97316', '#A855F7', '#FACC15'],
  },
  {
    id: 'earthday',
    label: 'Earth Day',
    emoji: '🌍',
    greeting: 'Happy Earth Day! Building lightweight, sustainable digital products.',
    effect: 'petals',
    electric: '#059669',
    royal: '#0284C7',
    navy: '#064E3B',
    sky: '#A7F3D0',
    colors: ['#10B981', '#38BDF8', '#34D399', '#BAE6FD'],
  },
  {
    id: 'techday',
    label: 'Engineers Day',
    emoji: '🚀',
    greeting: 'Happy Engineers Day! Turning bold ideas into live software.',
    effect: 'sparkles',
    electric: '#2F6BFF',
    royal: '#1D4ED8',
    navy: '#0A1B4D',
    sky: '#BFD9FF',
    colors: ['#2F6BFF', '#38BDF8', '#60A5FA', '#FFFFFF'],
  },
  {
    id: 'custom',
    label: 'Custom Event',
    emoji: '🎊',
    greeting: 'Celebrating a special milestone — thank you for visiting!',
    effect: 'confetti',
    electric: '#2F6BFF',
    royal: '#1D4ED8',
    navy: '#0A1B4D',
    sky: '#BFD9FF',
    colors: ['#2F6BFF', '#38BDF8', '#F59E0B', '#EC4899'],
  },
];

export const DEFAULT_ADMIN_SETTINGS = {
  accentPreset: 'sapphire',
  customAccent: '#2F6BFF',
  heroParticles: true,
  adminAuth: DEFAULT_ADMIN_AUTH,
  sections: {
    about: true,
    education: true,
    projects: true,
    skills: true,
    certifications: true,
    reviews: true,
    contact: true,
    showreel: true,
    githubRepos: true,
  },
  announcement: {
    enabled: false,
    badge: 'NEW',
    text: 'Open for freelance web & AI builds — let’s launch something remarkable!',
    ctaLabel: 'Hire Me',
    ctaHref: '#contact',
    variant: 'aurora',
    dismissible: true,
    scrolling: true,
  },
  festival: {
    enabled: false,
    preset: 'diwali',
    customLabel: 'Special Event',
    customEmoji: '🎊',
    customColor: '#2F6BFF',
    bannerText: 'Happy Diwali! Wishing you light, innovation & prosperity.',
    showBanner: true,
    effect: 'sparkles',
    intensity: 'medium',
    applyThemeColors: true,
  },
  maintenance: {
    enabled: false,
    title: 'Upgrading the Experience',
    message:
      'Currently polishing new projects and AI workflows. Check back shortly or reach out directly below.',
    eta: 'Returning Shortly',
    showContactLinks: true,
  },
  features: {
    commandPalette: true,
    backToTop: true,
    navigationBeam: true,
    availableBadge: true,
    showContactForm: true,
    showWhatsappSling: true,
  },
};

const BUNDLED_ASSETS = import.meta.glob('../assets/**/*.{png,jpg,jpeg,webp,svg}', {
  eager: true,
  import: 'default',
});

function resolveBundledAssetValue(val) {
  if (typeof val === 'string') {
    if (val.startsWith('/src/assets/')) {
      const key = val.replace(/^\/src\/assets\//, '../assets/');
      if (BUNDLED_ASSETS[key]) {
        return BUNDLED_ASSETS[key];
      }
    }
    return val;
  }
  if (Array.isArray(val)) {
    return val.map(resolveBundledAssetValue);
  }
  if (val && typeof val === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(val)) {
      next[k] = resolveBundledAssetValue(v);
    }
    return next;
  }
  return val;
}

function deepClone(obj) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(obj);
    } catch {
      // Fallback
    }
  }
  return JSON.parse(JSON.stringify(obj));
}

function mergeWithDefaults(defaults, saved) {
  if (!saved || typeof saved !== 'object') return deepClone(defaults);
  if (Array.isArray(defaults)) {
    return Array.isArray(saved) ? resolveBundledAssetValue(saved) : deepClone(defaults);
  }
  const result = {};
  const keys = new Set([...Object.keys(defaults), ...Object.keys(saved)]);
  keys.forEach((key) => {
    const defVal = defaults[key];
    const savedVal = saved[key];
    if (savedVal === undefined) {
      result[key] = deepClone(defVal);
    } else if (
      defVal &&
      typeof defVal === 'object' &&
      !Array.isArray(defVal) &&
      savedVal &&
      typeof savedVal === 'object' &&
      !Array.isArray(savedVal)
    ) {
      result[key] = mergeWithDefaults(defVal, savedVal);
    } else {
      result[key] = resolveBundledAssetValue(savedVal);
    }
  });
  return result;
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(47, 107, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return `rgba(47, 107, 255, ${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const raw = localStorage.getItem(DATA_STORAGE_KEY);
      if (!raw) return deepClone(defaultPortfolioData);
      return mergeWithDefaults(defaultPortfolioData, JSON.parse(raw));
    } catch {
      return deepClone(defaultPortfolioData);
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_ADMIN_SETTINGS);
      return mergeWithDefaults(DEFAULT_ADMIN_SETTINGS, JSON.parse(raw));
    } catch {
      return deepClone(DEFAULT_ADMIN_SETTINGS);
    }
  });

  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [liveSyncStatus, setLiveSyncStatus] = useState('connecting');
  const clientIdRef = useRef(`tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const suppressBroadcastRef = useRef(false);
  const hydratedRef = useRef(false);
  const syncTimerRef = useRef(null);
  const staticHostRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  const applyRemoteSnapshot = useCallback((payload) => {
    if (!payload || typeof payload !== 'object') return;
    if (payload.clientId && payload.clientId === clientIdRef.current) return;

    suppressBroadcastRef.current = true;
    if (payload.reset) {
      setData(deepClone(defaultPortfolioData));
      setSettings(deepClone(DEFAULT_ADMIN_SETTINGS));
      try {
        localStorage.removeItem(DATA_STORAGE_KEY);
        localStorage.removeItem(SETTINGS_STORAGE_KEY);
      } catch {
        // Ignore
      }
    } else {
      if (payload.data) {
        setData(mergeWithDefaults(defaultPortfolioData, payload.data));
      }
      if (payload.settings) {
        setSettings(mergeWithDefaults(DEFAULT_ADMIN_SETTINGS, payload.settings));
      }
    }
    setTimeout(() => {
      suppressBroadcastRef.current = false;
    }, 50);
  }, []);

  // Hydrate initial state from Vite server (/api/portfolio-state) or static /portfolio-config.json
  // and connect SSE (/api/portfolio-stream) for instant real-time cross-browser/cross-profile sync
  useEffect(() => {
    let cancelled = false;
    let eventSource = null;

    const connectEventStream = () => {
      if (cancelled || staticHostRef.current || typeof EventSource === 'undefined') {
        if (!cancelled) setLiveSyncStatus('local');
        return;
      }
      try {
        eventSource = new EventSource('/api/portfolio-stream');
        eventSource.onopen = () => {
          if (!cancelled) setLiveSyncStatus('live');
        };
        eventSource.onmessage = (event) => {
          if (cancelled || !event.data) return;
          try {
            const payload = JSON.parse(event.data);
            applyRemoteSnapshot(payload);
          } catch {
            // Ignore invalid SSE packet
          }
        };
        eventSource.onerror = () => {
          if (!cancelled) setLiveSyncStatus('local');
        };
      } catch {
        if (!cancelled) setLiveSyncStatus('local');
      }
    };

    const loadInitial = async () => {
      let hasLiveApi = false;
      try {
        const res = await fetch('/api/portfolio-state', { cache: 'no-store' });
        if (!cancelled && res.ok) {
          const ct = res.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            hasLiveApi = true;
            const json = await res.json();
            if (json && (json.data || json.settings)) {
              applyRemoteSnapshot(json);
            }
          }
        }
      } catch {
        hasLiveApi = false;
      }

      if (!hasLiveApi && !cancelled) {
        staticHostRef.current = true;
        setLiveSyncStatus('local');
        try {
          const staticRes = await fetch('/portfolio-config.json', { cache: 'no-store' });
          const staticCt = staticRes.headers.get('content-type') || '';
          if (!cancelled && staticRes.ok && staticCt.includes('application/json')) {
            const json = await staticRes.json();
            if (json && (json.data || json.settings)) {
              applyRemoteSnapshot(json);
            }
          }
        } catch {
          // LocalStorage fallback remains active
        }
      }

      if (!cancelled) {
        hydratedRef.current = true;
        connectEventStream();
      }
    };

    loadInitial();

    return () => {
      cancelled = true;
      eventSource?.close();
    };
  }, [applyRemoteSnapshot]);

  // Broadcast edits to Vite server -> saves to public/portfolio-config.json + notifies all open browsers
  const pushToServer = useCallback((nextData, nextSettings) => {
    if (suppressBroadcastRef.current || staticHostRef.current) return;
    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      fetch('/api/portfolio-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: clientIdRef.current,
          data: nextData,
          settings: nextSettings,
        }),
      }).catch(() => {
        // Static/offline mode safely relies on localStorage
      });
    }, 60);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    pushToServer(data, settings);
  }, [data, settings, pushToServer]);

  // Real-time same-browser tab synchronization via localStorage events
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === DATA_STORAGE_KEY && e.newValue) {
        try {
          suppressBroadcastRef.current = true;
          setData(mergeWithDefaults(defaultPortfolioData, JSON.parse(e.newValue)));
          setTimeout(() => {
            suppressBroadcastRef.current = false;
          }, 40);
        } catch {
          // Ignore malformed JSON
        }
      } else if (e.key === SETTINGS_STORAGE_KEY && e.newValue) {
        try {
          suppressBroadcastRef.current = true;
          setSettings(mergeWithDefaults(DEFAULT_ADMIN_SETTINGS, JSON.parse(e.newValue)));
          setTimeout(() => {
            suppressBroadcastRef.current = false;
          }, 40);
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Apply active theme accent (Festival overrides when enabled + applyThemeColors, else accentPreset)
  useEffect(() => {
    const styleId = 'loga-ml-dynamic-accent';
    let styleEl = document.getElementById(styleId);

    const activeFestival =
      settings.festival?.enabled && settings.festival?.applyThemeColors
        ? settings.festival.preset === 'custom'
          ? {
              id: 'custom',
              electric: settings.festival.customColor || '#2F6BFF',
              royal: settings.festival.customColor || '#1D4ED8',
              navy: '#0A1B4D',
              sky: '#BFD9FF',
            }
          : FESTIVAL_PRESETS.find((f) => f.id === settings.festival.preset)
        : null;

    const preset = activeFestival
      ? {
          id: `festival-${activeFestival.id}`,
          electric: activeFestival.electric,
          royal: activeFestival.royal,
          navy: activeFestival.navy,
          sky: activeFestival.sky,
          glow: hexToRgba(activeFestival.electric, 0.38),
        }
      : settings.accentPreset === 'custom'
        ? {
            id: 'custom',
            electric: settings.customAccent || '#2F6BFF',
            royal: settings.customAccent || '#1D4ED8',
            navy: '#0A1B4D',
            sky: '#BFD9FF',
            glow: hexToRgba(settings.customAccent || '#2F6BFF', 0.38),
          }
        : ACCENT_PRESETS.find((p) => p.id === settings.accentPreset) || ACCENT_PRESETS[0];

    document.documentElement.style.setProperty('--accent-electric', preset.electric);
    document.documentElement.style.setProperty('--accent-royal', preset.royal);
    document.documentElement.style.setProperty('--accent-glow', preset.glow);

    if (preset.id === 'sapphire') {
      if (styleEl) styleEl.remove();
      return;
    }

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      .text-accent-electric, .theme-accent-bright, .theme-accent-royal, .theme-nav-text-active {
        color: ${preset.electric} !important;
      }
      .bg-accent-electric, .theme-accent-dot {
        background-color: ${preset.electric} !important;
      }
      .text-editorial-gradient {
        background: linear-gradient(125deg, #0A1B4D 0%, ${preset.royal} 45%, ${preset.electric} 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        color: transparent !important;
      }
      html.dark .text-editorial-gradient {
        background: linear-gradient(125deg, #FFFFFF 0%, ${preset.sky} 45%, ${preset.electric} 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        color: transparent !important;
      }
      .bg-editorial-gradient {
        background-color: ${preset.electric} !important;
        background-image: linear-gradient(135deg, ${preset.navy} 0%, ${preset.royal} 48%, ${preset.electric} 100%) !important;
      }
      .theme-pill-eyebrow, .theme-pill-soft {
        border-color: ${hexToRgba(preset.electric, 0.35)} !important;
        color: ${preset.royal} !important;
      }
      html.dark .theme-pill-eyebrow, html.dark .theme-pill-soft {
        color: ${preset.sky} !important;
      }
      .theme-ring-fill {
        stroke: ${preset.electric} !important;
      }
      .shadow-blue-glow {
        box-shadow: 0 14px 36px -8px ${preset.glow} !important;
      }
    `;
  }, [
    settings.accentPreset,
    settings.customAccent,
    settings.festival?.enabled,
    settings.festival?.preset,
    settings.festival?.applyThemeColors,
    settings.festival?.customColor,
  ]);

  const updateData = useCallback((updater) => {
    setData((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }, []);

  const updateSectionData = useCallback((key, updater) => {
    setData((prev) => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }));
  }, []);

  const updateSettings = useCallback((updater) => {
    setSettings((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }, []);

  const unlockAdmin = useCallback(
    (credentials) => {
      const ok = verifyAdminCredentials(credentials, settings.adminAuth);
      if (ok) {
        setIsUnlocked(true);
        try {
          sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
        } catch {
          // Ignore
        }
        return true;
      }
      return false;
    },
    [settings.adminAuth]
  );

  const updateAdminCredentials = useCallback(({ email, password, pin }) => {
    setSettings((prev) => {
      const currentAuth = prev.adminAuth || DEFAULT_ADMIN_AUTH;
      const nextAuth = {
        emailHash: email?.trim()
          ? hashAdminCredential(email.trim().toLowerCase())
          : currentAuth.emailHash,
        passwordHash: password?.trim()
          ? hashAdminCredential(password.trim())
          : currentAuth.passwordHash,
        pinHash: pin?.trim()
          ? hashAdminCredential(pin.trim())
          : currentAuth.pinHash,
      };
      return { ...prev, adminAuth: nextAuth };
    });
  }, []);

  const lockAdmin = useCallback(() => {
    setIsUnlocked(false);
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const resetAll = useCallback(() => {
    const freshData = deepClone(defaultPortfolioData);
    const freshSettings = deepClone(DEFAULT_ADMIN_SETTINGS);
    suppressBroadcastRef.current = true;
    setData(freshData);
    setSettings(freshSettings);
    try {
      localStorage.removeItem(DATA_STORAGE_KEY);
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {
      // Ignore
    }
    fetch('/api/portfolio-state', { method: 'DELETE' }).catch(() => {});
    setTimeout(() => {
      suppressBroadcastRef.current = false;
    }, 60);
  }, []);

  const importBackup = useCallback((payload) => {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid JSON backup file.');
    }
    if (payload.data) {
      setData(mergeWithDefaults(defaultPortfolioData, payload.data));
      if (payload.settings) {
        setSettings(mergeWithDefaults(DEFAULT_ADMIN_SETTINGS, payload.settings));
      }
    } else if (payload.brand || payload.hero || payload.projects) {
      setData(mergeWithDefaults(defaultPortfolioData, payload));
    } else {
      throw new Error('Unrecognized portfolio backup format.');
    }
  }, []);

  const exportBackup = useCallback(() => {
    return {
      exportedAt: new Date().toISOString(),
      version: 1,
      data,
      settings,
    };
  }, [data, settings]);

  const value = useMemo(
    () => ({
      data,
      defaultData: defaultPortfolioData,
      settings,
      isUnlocked,
      liveSyncStatus,
      updateData,
      updateSectionData,
      updateSettings,
      unlockAdmin,
      updateAdminCredentials,
      lockAdmin,
      resetAll,
      importBackup,
      exportBackup,
    }),
    [
      data,
      settings,
      isUnlocked,
      liveSyncStatus,
      updateData,
      updateSectionData,
      updateSettings,
      unlockAdmin,
      updateAdminCredentials,
      lockAdmin,
      resetAll,
      importBackup,
      exportBackup,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside <PortfolioProvider>');
  }
  return ctx;
}
