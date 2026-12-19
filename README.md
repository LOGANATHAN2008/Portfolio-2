# Loganathan M (Loga ML) — Editorial Portfolio

An animation-rich personal portfolio for **Loganathan M (Loga ML)** built with React 18, Vite, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger, Lenis, and OGL WebGL particles in a **Premium White & Blue Editorial** design system (with an optional Dark-Blue mode toggle).

## Highlights

- **Design System**: White (`#FFFFFF`), Snow (`#F6F9FF`), Ice (`#EAF2FF`), Sky (`#BFD9FF`), Electric Blue (`#2F6BFF`), Royal Blue (`#1D4ED8`), Navy (`#0A1B4D`), and an animated Dark-Blue mode switcher.
- **Editorial Typography**: `Sora` display headings, `Instrument Serif` italic blue-gradient accents, `Inter` body text, and `JetBrains Mono` numbered labels (`01 / 06` – `06 / 06`).
- **Signature Interactions**:
  - Self-drawing SVG stroke `"Loga ML"` preloader with `0 → 100` counter and upward curtain wipe
  - Custom morphing cursor (`View`, `Drag`, `Open` labels) disabled on touch devices
  - Scroll progress bar & floating Back-to-top button with circular progress ring
  - Magnetic buttons/nav links with hover-scramble text effect and hide-on-scroll-down navbar
  - `SplitText` reveals, `RevealImage` clip-path masks, 3D tilt + glare cards, and GSAP ScrollTrigger timeline
  - Scroll-direction-reversing marquee bands & interactive Skills Stack Inspector
  - Horizontal draggable projects carousel + full-screen project details modal + certificate zoom lightbox
  - Contact form with floating labels, validation, honeypot spam protection, confetti burst, and Formspree/EmailJS support
  - JSON-LD `Person` schema, SEO meta tags, Open Graph tags, and downloadable resume (`public/Loganathan-M-Resume.pdf`)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional)

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set **either** Formspree **or** EmailJS variables:

```env
# Option 1: Formspree
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/your_form_id

# Option 2: EmailJS
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

> If left blank, the contact form runs in local demo mode with validation and feedback toasts.

### 3. Run Locally

```bash
npm run dev
```
*(In Windows PowerShell, use `npm.cmd run dev` if script execution policy blocks `npm.ps1`.)*

### 4. Production Build & Preview

```bash
npm run build
npm run preview
```

## Deployment

- **Vercel**: Import repository in Vercel (or run `vercel`), set Framework Preset to **Vite**, Build Command `npm run build`, Output Directory `dist`, and add `VITE_*` variables in Environment Variables.
- **Netlify**: Connect repository or upload `dist/`, set Build Command `npm run build`, Publish Directory `dist`, and configure `VITE_*` environment variables.

---

© 2025 Loganathan M. All Rights Reserved.
