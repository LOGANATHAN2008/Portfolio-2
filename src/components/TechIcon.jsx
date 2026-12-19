import { useId } from 'react';
import { Code2 } from 'lucide-react';

/**
 * Authentic multi-color tech brand icons (inline SVGs using React useId() so
 * gradient definitions remain collision-free across marquee, grid, and inspector).
 */
export default function TechIcon({ name = '', className = 'h-5 w-5' }) {
  const uid = useId().replace(/:/g, '');
  const key = String(name).trim().toLowerCase();

  switch (key) {
    case 'html5':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#E34F26" d="M5.2 3h21.6l-1.96 22.02L16 28l-8.84-2.98L5.2 3Z" />
          <path fill="#EF652A" d="M16 5v20.9l7.15-2.41L24.8 5H16Z" />
          <path
            fill="#FFFFFF"
            d="M16 14.3h-4.18l-.29-3.25H16V8.1H8.26l.08.88.77 8.62H16v-3.3Zm0 7.6-.02.01-3.32-.9-.21-2.38H9.5l.38 4.24 6.1 1.7.02-.01V21.9Z"
          />
          <path
            fill="#EBEBEB"
            d="M16 14.3v3.3h3.68l-.35 3.41-3.33.9v2.75l6.1-1.7.05-.5.7-7.82.07-.34H16Zm0-6.2v2.95h7.15l.06-.67.14-1.46.07-.82H16Z"
          />
        </svg>
      );

    case 'css3':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#1572B6" d="M5.2 3h21.6l-1.96 22.02L16 28l-8.84-2.98L5.2 3Z" />
          <path fill="#33A9DC" d="M16 5v20.9l7.15-2.41L24.8 5H16Z" />
          <path
            fill="#FFFFFF"
            d="M16 14.3H9.72l.27 2.95H16V14.3Zm0-6.2H8.92l.28 2.95H16V8.1Zm0 13.8-.02.01-3.3-.89-.21-2.38H9.5l.37 4.23 6.11 1.7.02-.01V21.9Z"
          />
          <path
            fill="#EBEBEB"
            d="M19.68 17.25l-.34 3.77-3.34.9v2.75l6.12-1.7.05-.5.8-8.85.08-.82.34-3.7H16v2.95h3.95l-.24 3.25H16v2.95h3.68Z"
          />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="5" fill="#F7DF1E" />
          <path
            fill="#111827"
            d="M17.3 22.4c.42.68.96 1.18 1.92 1.18.81 0 1.32-.4 1.32-.96 0-.67-.53-.9-1.42-1.29l-.49-.21c-1.41-.6-2.35-1.35-2.35-2.94 0-1.46 1.11-2.58 2.86-2.58 1.24 0 2.13.43 2.77 1.56l-1.52.97c-.33-.6-.69-.83-1.25-.83-.57 0-.93.36-.93.83 0 .58.36.82 1.2 1.18l.49.21c1.66.71 2.6 1.44 2.6 3.07 0 1.76-1.38 2.72-3.24 2.72-1.82 0-2.99-.86-3.57-2l1.61-.91Zm-6.86.17c.31.55.59 1.02 1.26 1.02.64 0 1.05-.25 1.05-1.24V15.7h1.96v6.68c0 2.03-1.19 2.95-2.92 2.95-1.56 0-2.47-.81-2.93-1.78l1.58-.98Z"
          />
        </svg>
      );

    case 'react':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="2.6" fill="#00D8FF" />
          <g fill="none" stroke="#00D8FF" strokeWidth="1.65">
            <ellipse cx="16" cy="16" rx="12.5" ry="4.8" />
            <ellipse cx="16" cy="16" rx="12.5" ry="4.8" transform="rotate(60 16 16)" />
            <ellipse cx="16" cy="16" rx="12.5" ry="4.8" transform="rotate(120 16 16)" />
          </g>
        </svg>
      );

    case 'python': {
      const pyBlue = `pyB-${uid}`;
      const pyYellow = `pyY-${uid}`;
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={pyBlue} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#387EB8" />
              <stop offset="100%" stopColor="#366994" />
            </linearGradient>
            <linearGradient id={pyYellow} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE052" />
              <stop offset="100%" stopColor="#FFC331" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#${pyBlue})`}
            d="M15.88 3C9.68 3 10.07 5.7 10.07 5.7v2.8h5.92v.84H7.73S3.8 8.9 3.8 15.13c0 6.22 3.43 6 3.43 6h2.04v-2.9s-.11-3.44 3.38-3.44h5.82s3.27.05 3.27-3.16V6.26S22.25 3 15.88 3Zm-3.23 1.93a1.07 1.07 0 1 1 0 2.14 1.07 1.07 0 0 1 0-2.14Z"
          />
          <path
            fill={`url(#${pyYellow})`}
            d="M16.12 29c6.2 0 5.81-2.7 5.81-2.7v-2.8h-5.92v-.84h8.26s3.93.44 3.93-5.79c0-6.22-3.43-6-3.43-6h-2.04v2.9s.11 3.44-3.38 3.44h-5.82s-3.27-.05-3.27 3.16v5.37S9.75 29 16.12 29Zm3.23-1.93a1.07 1.07 0 1 1 0-2.14 1.07 1.07 0 0 1 0 2.14Z"
          />
        </svg>
      );
    }

    case 'gemini api':
    case 'ai': {
      const gemGrad = `gem-${uid}`;
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={gemGrad} x1="15%" y1="15%" x2="88%" y2="88%">
              <stop offset="0%" stopColor="#1C7DF7" />
              <stop offset="48%" stopColor="#5B6CFF" />
              <stop offset="100%" stopColor="#9C6BFF" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#${gemGrad})`}
            d="M16 2.5C16.55 9.95 22.05 15.45 29.5 16 22.05 16.55 16.55 22.05 16 29.5 15.45 22.05 9.95 16.55 2.5 16 9.95 15.45 15.45 9.95 16 2.5Z"
          />
        </svg>
      );
    }

    case 'php':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="16" rx="14" ry="8.8" fill="#777BB4" />
          <ellipse cx="16" cy="16" rx="12.2" ry="7.2" fill="#4F5B93" />
          <text
            x="16"
            y="19.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="10.2"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="-0.5"
          >
            php
          </text>
        </svg>
      );

    case 'mysql':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="8.5" rx="9.5" ry="3.4" fill="#00758F" />
          <path
            fill="#00758F"
            d="M6.5 10.6v4.6c0 1.88 4.25 3.4 9.5 3.4s9.5-1.52 9.5-3.4v-4.6c-1.85 1.4-5.45 2.2-9.5 2.2s-7.65-.8-9.5-2.2Z"
          />
          <path
            fill="#0097A7"
            d="M6.5 17.5v5.1c0 1.88 4.25 3.4 9.5 3.4s9.5-1.52 9.5-3.4v-5.1c-1.85 1.4-5.45 2.2-9.5 2.2s-7.65-.8-9.5-2.2Z"
          />
          <circle cx="23.4" cy="23.2" r="4.6" fill="#F29111" stroke="#FFFFFF" strokeWidth="1.4" />
          <path fill="#FFFFFF" d="M21.4 23.2h4M23.4 21.2v4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'firebase':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#FFA000" d="M7.5 23.6L11.2 4.8c.15-.7 1.1-.85 1.45-.2L16.4 11.7 7.5 23.6Z" />
          <path fill="#F57C00" d="M7.5 23.6l13.7-12.9c.5-.48 1.32-.17 1.43.52l2.12 12.38L16.1 28.6c-.48.27-1.08.27-1.56 0L7.5 23.6Z" />
          <path fill="#FFCA28" d="M7.5 23.6l2.45-15.15c.12-.74 1.07-.95 1.48-.33L24.75 23.6 16.1 28.6c-.48.27-1.08.27-1.56 0L7.5 23.6Z" />
        </svg>
      );

    case 'cloudinary':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="22.8" cy="10.2" r="2.6" fill="#F59E0B" />
          <path
            fill="#3448C5"
            d="M23.6 14A7.1 7.1 0 0 0 9.9 12 5.4 5.4 0 0 0 8.8 22.8h14.4a4.4 4.4 0 0 0 .4-8.8Z"
          />
          <path fill="#FFFFFF" d="M16 12.8l-3.4 3.6h2.1v4h2.6v-4h2.1L16 12.8Z" />
        </svg>
      );

    case 'github':
      return (
        <svg viewBox="0 0 32 32" className={`${className} theme-github-svg`} aria-hidden="true">
          <path
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16 3C8.82 3 3 8.82 3 16c0 5.75 3.73 10.62 8.9 12.34.65.12.89-.28.89-.62 0-.31-.01-1.33-.02-2.42-3.62.79-4.38-1.54-4.38-1.54-.59-1.5-1.44-1.9-1.44-1.9-1.18-.81.09-.79.09-.79 1.3.09 1.99 1.34 1.99 1.34 1.16 1.99 3.04 1.41 3.78 1.08.12-.84.45-1.41.82-1.74-2.89-.33-5.93-1.45-5.93-6.43 0-1.42.51-2.58 1.34-3.49-.13-.33-.58-1.66.13-3.45 0 0 1.09-.35 3.58 1.33a12.4 12.4 0 0 1 6.52 0c2.48-1.68 3.57-1.33 3.57-1.33.71 1.79.26 3.12.13 3.45.84.91 1.34 2.07 1.34 3.49 0 5-3.05 6.1-5.95 6.42.47.4.88 1.2.88 2.41 0 1.74-.02 3.15-.02 3.58 0 .35.23.75.9.62A13 13 0 0 0 29 16c0-7.18-5.82-13-13-13Z"
          />
        </svg>
      );

    case 'vs code':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#0065A9" d="M4.2 11.4L6.3 9.7c.4-.3 1-.3 1.4.05L22.5 23.2l-1.5 2.9c-.4.75-1.4.85-1.95.2L4.1 12.8c-.4-.4-.35-1.05.1-1.4Z" />
          <path fill="#007ACC" d="M4.2 20.6l1.9 1.65c.4.35 1 .3 1.4-.05L22.5 8.8l-1.5-2.9c-.4-.75-1.4-.85-1.95-.2L4.1 19.2c-.4.4-.35 1.05.1 1.4Z" />
          <path fill="#1F9CF0" d="M22.5 4.2l4.6 2.2c.55.26.9.82.9 1.43v16.34c0 .61-.35 1.17-.9 1.43l-4.6 2.2c-.78.37-1.68-.2-1.68-1.06V5.26c0-.86.9-1.43 1.68-1.06Z" />
        </svg>
      );

    case 'video editing': {
      const vidGrad = `vid-${uid}`;
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={vidGrad} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect x="3" y="5" width="26" height="22" rx="5" fill={`url(#${vidGrad})`} />
          <path fill="#FFFFFF" fillOpacity="0.24" d="M4.5 9.5h23M9 5v4.5M16 5v4.5M23 5v4.5" stroke="#FFFFFF" strokeWidth="1.6" />
          <path fill="#FFFFFF" d="M13.5 13.5v9l7.2-4.5-7.2-4.5Z" />
        </svg>
      );
    }

    case 'image editing': {
      const imgGrad = `img-${uid}`;
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={imgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="26" height="24" rx="5.5" fill={`url(#${imgGrad})`} />
          <circle cx="11.2" cy="11.5" r="2.4" fill="#FDE047" />
          <path fill="#FFFFFF" d="M6.5 23.5l5.4-6.2 3.8 4.1 4.2-5.4 5.6 7.5H6.5Z" />
        </svg>
      );
    }

    default:
      return <Code2 className={className} aria-hidden="true" />;
  }
}
