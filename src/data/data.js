import loganathanHeroCutout from '../assets/loganathan-hero-cutout.png';
import loganathanAbout from '../assets/loganathan-about.jpg';
import logoLight from '../assets/logo-light.jpg';
import logoDark from '../assets/logo-dark.jpg';
import logoMarkLight from '../assets/logo-mark-light.png';
import logoMarkDark from '../assets/logo-mark-dark.png';

import bookingThumb from '../assets/projects/booking-thumb.jpg';
import examproThumb from '../assets/projects/exampro-thumb.jpg';
import learningThumb from '../assets/projects/learning-thumb.jpg';
import healthcareThumb from '../assets/projects/healthcare-thumb.jpg';
import languageThumb from '../assets/projects/language-thumb.jpg';
import weatherThumb from '../assets/projects/weather-thumb.jpg';
import resumeThumb from '../assets/projects/resume-thumb.jpg';
import qrThumb from '../assets/projects/qr-thumb.jpg';
import bloodThumb from '../assets/projects/blood-thumb.jpg';

import certFrontendJpg from '../assets/certs/cert-frontend.jpg';
import certVisionAi from '../assets/certs/cert-vision-ai.svg';
import certCscu from '../assets/certs/cert-cscu.svg';
import certLlm from '../assets/certs/cert-llm.svg';
import certCyberJpg from '../assets/certs/cert-cyber.jpg';
import certStatsJpg from '../assets/certs/cert-stats.jpg';

import logoInfosysSpringboard from '../assets/certs/logo-infosys-springboard.png';
import logoDsu from '../assets/certs/logo-dsu.png';
import logoEcCouncil from '../assets/certs/logo-ec-council.png';
import logoGoogleCloud from '../assets/certs/logo-google-cloud.webp';

import avatarOne from '../assets/avatars/avatar-1.svg';
import avatarTwo from '../assets/avatars/avatar-2.svg';
import avatarThree from '../assets/avatars/avatar-3.svg';

/**
 * Central portfolio content for Loganathan M (Loga ML).
 * All copy, URLs, projects, skills, certifications, and client reviews live here.
 */
export const portfolioData = {
  brand: {
    name: 'Loganathan M',
    shortBrand: 'Loga ML',
    subtitle: 'BCA · Web & AI',
    watermark: 'LOGA ML',
    resumeUrl: '/Loganathan-M-Resume.pdf',
    resumeFilename: 'Loganathan-M-Resume.pdf',
    cutoutImage: loganathanHeroCutout,
    cutoutAlt:
      'Loganathan M (Loga ML / Loganathan AI) — Full-Stack Web Developer Portrait in Bangalore',
    aboutImage: loganathanAbout,
    aboutImageAlt:
      'Loganathan M (Loga Bangalore) campus portrait at Dayananda Sagar University, Bangalore',
    logoLight,
    logoDark,
    logoMarkLight,
    logoMarkDark,
    logoAlt: 'Loga ML — Loganathan M Web Developer & Loganathan AI Official Logo',
  },

  navLinks: [
    { id: 'about', label: 'About' },
    { id: 'education', label: 'Education' },
    { id: 'projects', label: 'Work' },
    { id: 'skills', label: 'Skills' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'contact', label: 'Contact' },
  ],

  hero: {
    eyebrow: 'Freelance — Loga ML · Available for work',
    heading: 'Loganathan M',
    roles: [
      'Aspiring Full-Stack Developer',
      'AI & Data Science Enthusiast',
      'Freelance Web Developer',
    ],
    tagline: 'Building modern, user-friendly web & AI products.',
    intro:
      'BCA student at Dayananda Sagar University, Bangalore, crafting intuitive interfaces, full-stack web apps and practical AI solutions.',
    primaryCta: 'Hire Me',
    secondaryCta: 'View Resume',
    socials: [
      { name: 'GitHub', href: 'https://github.com/LOGANATHAN2008', icon: 'Github' },
      { name: 'LinkedIn', href: 'https://www.linkedin.com/in/loganathanm-in', icon: 'Linkedin' },
      {
        name: 'Instagram (@kutty_loga_)',
        handle: '@kutty_loga_',
        href: 'https://www.instagram.com/kutty_loga_',
        icon: 'Instagram',
      },
      {
        name: 'Instagram (@loganathanm.in)',
        handle: '@loganathanm.in',
        href: 'https://www.instagram.com/loganathanm.in',
        icon: 'Instagram',
      },
      { name: 'WhatsApp', href: 'https://wa.me/917010123479', icon: 'MessageCircle' },
    ],
    orbitBadges: [
      { id: 'react', label: 'React', detail: 'Frontend UI' },
      { id: 'python', label: 'Python', detail: 'AI & Data' },
      { id: 'ai', label: 'AI', detail: 'Gemini API' },
      { id: 'firebase', label: 'Firebase', detail: 'Realtime DB' },
    ],
    stats: [
      { id: 'projects', type: 'counter', value: 30, suffix: '+', label: 'Projects Built' },
      { id: 'certs', type: 'counter', value: 10, suffix: '+', label: 'Certifications' },
      { id: 'clients', type: 'text', display: 'Freelance', label: 'Clients Served' },
      { id: 'active', type: 'counter', value: 2026, suffix: '', label: 'Active Freelancer' },
    ],
  },

  about: {
    eyebrow: 'About Me',
    headingPrefix: 'Background &',
    headingAccent: 'engineering focus',
    bioSegments: [
      { text: "Hi, I'm Loganathan from Vellore, currently pursuing my BCA at " },
      { text: 'Dayananda Sagar University (DSU), Bangalore', highlight: true },
      { text: '. I am an enthusiastic and dedicated learner with a strong passion for ' },
      { text: 'Artificial Intelligence', highlight: true },
      { text: ', ' },
      { text: 'Data Science', highlight: true },
      { text: ', and building ' },
      { text: 'modern web applications', highlight: true },
      { text: '. I specialize in software and web development, creating user-friendly digital solutions that blend ' },
      { text: 'functionality and style', highlight: true },
      { text: '. I enjoy working on innovative projects and aim to become a well-rounded ' },
      { text: 'full-stack developer', highlight: true },
      { text: '.' },
    ],
    miniCards: [
      { title: 'Web Development', detail: 'Responsive React & full-stack apps' },
      { title: 'AI & Data Science', detail: 'Python workflows & Gemini API' },
      { title: 'Freelance Projects', detail: 'Client-ready digital experiences' },
      { title: 'Full-Stack Goal', detail: 'End-to-end scalable architecture' },
    ],
    primaryCta: 'Hire Me',
    secondaryCta: 'Download Resume',
  },

  education: {
    eyebrow: 'Journey',
    headingPrefix: 'Experience &',
    headingAccent: 'education',
    filters: ['All', 'Education', 'Freelance'],
    items: [
      {
        id: 'freelance-loga-ml',
        type: 'Freelance',
        period: '2026',
        title: 'Freelance Web Developer — Loga ML',
        institution: 'Independent Freelance Practice',
        description:
          'Website freelancing projects (booking, learning, healthcare and more) built end-to-end for real-world usability and speed.',
        highlights: [
          'Delivered responsive web applications across booking, education, and healthcare domains',
          'Integrated interactive client scheduling, database backends, and clean UI systems',
        ],
        tags: ['React', 'Firebase', 'PHP', 'MySQL'],
      },
      {
        id: 'dsu-bca',
        type: 'Education',
        period: '2025 – 2028',
        title: 'BCA — Bachelor of Computer Application',
        institution: 'Dayananda Sagar University, Bangalore',
        description:
          'Undergraduate computer applications degree anchored in modern software engineering and applied intelligence.',
        highlights: [
          'Specializing in Web Development & AI',
          'Core focus on Python & Data Structures',
        ],
        tags: ['Python', 'Data Structures', 'Web & AI'],
      },
      {
        id: 'ksr-school',
        type: 'Education',
        period: '2024 – 2025',
        title: 'Higher Secondary Education',
        institution: 'KSR School, Madhanur, Tamil Nadu',
        description:
          'Focused academic preparation in computing principles, programming fundamentals, and analytical problem solving.',
        highlights: [
          'Specialized in Computer Applications',
          'Graduated with Distinction',
        ],
        tags: ['Computer Applications', 'Distinction'],
      },
      {
        id: 'sri-saraswathi',
        type: 'Education',
        period: '2022 – 2023',
        title: 'SSLC — Secondary School Certificate',
        institution: 'Sri Saraswathi Vidiyaliya Matric School',
        description:
          'Foundational secondary school education establishing discipline in mathematics, science, and early computing.',
        highlights: [],
        tags: ['SSLC', 'Academic Foundation'],
      },
    ],
  },

  projects: {
    eyebrow: 'Portfolio',
    headingPrefix: 'Selected',
    headingAccent: 'work',
    showreel: {
      src: '/media/loga-ml-reel.mp4',
      eyebrow: 'Loga ML · Visual Reel',
      title: 'Loga ML — Loganathan M Featured Motion Showcase',
      subtitle: 'Brand motion identity, interactive UI & full-stack craft by Loganathan M (Bangalore).',
      duration: '00:10 · HD',
      tags: ['Brand Motion', 'Interactive UI', 'HD Loop'],
    },
    filters: ['All', 'Web Apps', 'AI', 'Tools'],
    githubCta: {
      username: 'LOGANATHAN2008',
      reposLabel: 'View All Repos',
      hideReposLabel: 'Hide Repos',
      reposUrl: 'https://github.com/LOGANATHAN2008?tab=repositories',
      profileLabel: 'GitHub Profile',
      profileUrl: 'https://github.com/LOGANATHAN2008',
      exploreLabel: 'Explore GitHub Projects',
      exploreUrl: 'https://github.com/LOGANATHAN2008?tab=repositories',
    },
    items: [
      {
        id: 'freelance-booking',
        index: '01',
        title: 'Freelance Booking Website',
        category: 'Web Apps',
        categories: ['Web Apps'],
        url: 'https://book.loganathanm.in',
        image: bookingThumb,
        description:
          'Interactive client booking showcase enabling effortless service discovery, slot reservation, and instant confirmation.',
        features: [
          'Real-time date and slot availability picker with intuitive step progression',
          'Automated booking confirmation summary optimized for mobile clients',
          'Clean glassmorphism service showcase tailored for freelance conversions',
        ],
        tech: ['React', 'JavaScript', 'CSS3', 'Firebase'],
      },
      {
        id: 'exampro-dsu',
        index: '02',
        title: 'ExamPro DSU',
        category: 'Web Apps',
        categories: ['Web Apps', 'Tools'],
        url: 'https://dsu.loganathanm.in',
        image: examproThumb,
        description:
          'Structured online assessment and exam preparation platform engineered for university coursework and timed practice.',
        features: [
          'Timed MCQ test engine with instant score breakdowns and question navigation',
          'Progress dashboard tracking accuracy and completion across modules',
          'Responsive interface built for distraction-free desktop and mobile testing',
        ],
        tech: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'MySQL'],
      },
      {
        id: 'learning-platform',
        index: '03',
        title: 'Learning Platform',
        category: 'AI',
        categories: ['Web Apps', 'AI'],
        url: 'https://learn.loganathanm.in',
        image: learningThumb,
        description:
          'Guided e-learning portal combining structured curriculum modules, lesson media, and AI-assisted study guidance.',
        features: [
          'Modular lesson browser with visual completion progress indicators',
          'AI-powered study helper leveraging Gemini API for concept explanations',
          'Cloud-backed media and user state synchronization via Firebase',
        ],
        tech: ['React', 'Gemini API', 'Firebase', 'Cloudinary'],
      },
      {
        id: 'healthcare-portal',
        index: '04',
        title: 'Healthcare Portal',
        category: 'Web Apps',
        categories: ['Web Apps'],
        url: 'https://healthcare.loganathanm.in',
        image: healthcareThumb,
        description:
          'Patient-centric digital healthcare web application streamlining specialist discovery, appointments, and clinical info.',
        features: [
          'Doctor directory with specialization filters and consultation scheduling',
          'Clean patient record and health summary dashboard layout',
          'Accessible high-contrast UI designed for quick emergency and routine navigation',
        ],
        tech: ['HTML5', 'CSS3', 'PHP', 'MySQL'],
      },
      {
        id: 'language-app',
        index: '05',
        title: 'Language App',
        category: 'AI',
        categories: ['AI', 'Web Apps'],
        url: 'https://ling.loganathanm.in',
        image: languageThumb,
        description:
          'Interactive language learning application delivering smart flashcard drills, conversational prompts, and practice tracking.',
        features: [
          'Bilingual smart flashcard flips with contextual example sentences',
          'AI conversation practice prompts generated dynamically via Gemini API',
          'Clean audio-inspired practice rhythm and responsive card layout',
        ],
        tech: ['React', 'Gemini API', 'JavaScript', 'CSS3'],
      },
      {
        id: 'weather-analysis',
        index: '06',
        title: 'Weather Analysis',
        category: 'AI',
        categories: ['AI'],
        url: 'https://weather-analysis-6.onrender.com/',
        image: weatherThumb,
        description:
          'Data science and meteorological analytics dashboard visualizing regional climate trends, metrics, and forecast curves.',
        features: [
          'Python-driven meteorological data processing and trend visualization',
          'Interactive forecast cards displaying humidity, wind, and temperature shifts',
          'Clean analytical interface built for rapid climate comparison',
        ],
        tech: ['Python', 'JavaScript', 'HTML5', 'CSS3'],
      },
      {
        id: 'resume-generator',
        index: '07',
        title: 'Resume Generator',
        category: 'Tools',
        categories: ['Tools'],
        url: 'https://resume.loganathanm.in/resume-builder.html',
        image: resumeThumb,
        description:
          'Live split-screen ATS-friendly resume builder allowing instant section editing, real-time preview, and clean print export.',
        features: [
          'Two-pane live editor updating formatted A4 resume layout instantaneously',
          'Structured inputs for experience, education, skills, and project highlights',
          'Print-ready stylesheet producing crisp PDF resumes directly in the browser',
        ],
        tech: ['HTML5', 'CSS3', 'JavaScript'],
      },
      {
        id: 'qr-generator',
        index: '08',
        title: 'QR Generator',
        category: 'Tools',
        categories: ['Tools'],
        url: 'https://qr.loganathanm.in',
        image: qrThumb,
        description:
          'Fast, lightweight QR code utility generating crisp high-contrast scannable codes for links, profiles, and campaigns.',
        features: [
          'Instant client-side QR rendering for URLs, contacts, and custom text',
          'Customizable color and padding options with one-click image download',
          'Zero-latency single-page tool workflow across mobile and desktop',
        ],
        tech: ['HTML5', 'CSS3', 'JavaScript'],
      },
      {
        id: 'blood-donation',
        index: '09',
        title: 'Blood Donation',
        category: 'Web Apps',
        categories: ['Web Apps'],
        url: 'https://blood.loganathanm.in',
        image: bloodThumb,
        description:
          'Community blood donor registry and emergency request platform connecting donors with nearby medical requirements.',
        features: [
          'Blood-group filter chips enabling rapid donor lookup during urgent needs',
          'Structured donor registration and availability management backed by MySQL',
          'Mobile-first interface designed for fast access in critical situations',
        ],
        tech: ['PHP', 'MySQL', 'HTML5', 'CSS3'],
      },
    ],
  },

  skills: {
    eyebrow: 'Capabilities',
    headingPrefix: 'Technical',
    headingAccent: 'skills',
    categories: ['All', 'Frontend', 'Backend & DB', 'AI / Tools', 'Creative'],
    items: [
      {
        name: 'HTML5',
        category: 'Frontend',
        icon: 'Code2',
        proficiency: 95,
        usage: 'Semantic document architecture, accessible landmarks, SEO markup, and responsive foundations.',
      },
      {
        name: 'CSS3',
        category: 'Frontend',
        icon: 'Palette',
        proficiency: 92,
        usage: 'Modern Flexbox/Grid layouts, glassmorphism styling, custom keyframe motion, and Tailwind CSS systems.',
      },
      {
        name: 'JavaScript',
        category: 'Frontend',
        icon: 'Braces',
        proficiency: 90,
        usage: 'Interactive DOM logic, async API orchestration, form validation, and modular ES6+ utilities.',
      },
      {
        name: 'React',
        category: 'Frontend',
        icon: 'Atom',
        proficiency: 90,
        usage: 'Component-driven UI engineering, custom hooks, Framer Motion transitions, and state architecture.',
      },
      {
        name: 'Python',
        category: 'AI / Tools',
        icon: 'Terminal',
        proficiency: 88,
        usage: 'Data structures, weather data analysis pipelines, automation scripts, and AI backend prototyping.',
      },
      {
        name: 'Gemini API',
        category: 'AI / Tools',
        icon: 'Sparkles',
        proficiency: 86,
        usage: 'Building generative AI study assistants, smart language practice prompts, and intelligent workflows.',
      },
      {
        name: 'PHP',
        category: 'Backend & DB',
        icon: 'Server',
        proficiency: 82,
        usage: 'Server-side form handling, portal authentication, and dynamic database-driven web applications.',
      },
      {
        name: 'MySQL',
        category: 'Backend & DB',
        icon: 'Database',
        proficiency: 84,
        usage: 'Relational schema design, donor/patient directory queries, and structured exam assessment storage.',
      },
      {
        name: 'Firebase',
        category: 'Backend & DB',
        icon: 'Flame',
        proficiency: 85,
        usage: 'Realtime data sync, authentication flows, and cloud-hosted project deployments.',
      },
      {
        name: 'Cloudinary',
        category: 'Backend & DB',
        icon: 'Cloud',
        proficiency: 82,
        usage: 'Fast media optimization, asset transformations, and responsive CDN image delivery.',
      },
      {
        name: 'GitHub',
        category: 'AI / Tools',
        icon: 'GitBranch',
        proficiency: 88,
        usage: 'Clean branching workflows, versioned project history, and CI/CD deployment pipelines.',
      },
      {
        name: 'VS Code',
        category: 'AI / Tools',
        icon: 'Laptop',
        proficiency: 94,
        usage: 'Primary development workbench with linting, extensions, debugging, and integrated terminal workflows.',
      },
      {
        name: 'Video Editing',
        category: 'Creative',
        icon: 'Film',
        proficiency: 80,
        usage: 'Product showcase reels, smooth pacing cuts, and motion overlays for project presentations.',
      },
      {
        name: 'Image Editing',
        category: 'Creative',
        icon: 'Image',
        proficiency: 83,
        usage: 'Editorial cutouts, clean UI mockups, brand assets, and web-optimized graphic preparation.',
      },
    ],
  },

  certifications: {
    eyebrow: 'Recognition',
    headingPrefix: '',
    headingAccent: 'Certifications',
    headingSuffix: '& achievements',
    filters: ['All', 'Infosys', 'Google / EC-Council', 'Hackathon'],
    items: [
      {
        id: 'cert-frontend',
        title: 'Front End Web Developer',
        issuer: 'Infosys Springboard Certification',
        filterGroup: 'Infosys',
        category: 'Web Development',
        icon: 'Layout',
        thumbnail: logoInfosysSpringboard,
        image: certFrontendJpg,
        summary: 'Validated mastery in semantic HTML5, responsive CSS3 layouts, and interactive JavaScript.',
      },
      {
        id: 'cert-vision-ai',
        title: 'TECHFEST – VISION AI 2026',
        issuer: 'Dayananda Sagar University',
        filterGroup: 'Hackathon',
        category: 'Hackathon & AI',
        icon: 'Cpu',
        thumbnail: logoDsu,
        image: certVisionAi,
        summary: 'Recognized for building practical AI-driven application workflows at DSU Techfest 2026.',
      },
      {
        id: 'cert-cscu',
        title: 'Certified Secure Computer User (CSCU)',
        issuer: 'EC-Council',
        filterGroup: 'Google / EC-Council',
        category: 'Cybersecurity',
        icon: 'ShieldCheck',
        thumbnail: logoEcCouncil,
        image: certCscu,
        summary: 'Certified competence in foundational data security, safe networking, and endpoint protection.',
      },
      {
        id: 'cert-llm',
        title: 'Introduction to Large Language Models',
        issuer: 'Google Cloud',
        filterGroup: 'Google / EC-Council',
        category: 'Generative AI',
        icon: 'Sparkles',
        thumbnail: logoGoogleCloud,
        image: certLlm,
        summary: 'Completed Google Cloud foundation track covering LLM use cases, prompt tuning, and AI design.',
      },
      {
        id: 'cert-cyber',
        title: 'Intro to Cyber Security',
        issuer: 'Infosys Springboard Certification',
        filterGroup: 'Infosys',
        category: 'Cybersecurity',
        icon: 'Lock',
        thumbnail: logoInfosysSpringboard,
        image: certCyberJpg,
        summary: 'Core cybersecurity concepts spanning authentication, threat awareness, and secure web hygiene.',
      },
      {
        id: 'cert-stats',
        title: 'Probability & Statistics',
        issuer: 'Infosys Springboard Certification',
        filterGroup: 'Infosys',
        category: 'Data Science',
        icon: 'BarChart3',
        thumbnail: logoInfosysSpringboard,
        image: certStatsJpg,
        summary: 'Quantitative foundations in probability distributions and statistical reasoning for Data Science.',
      },
    ],
  },

  // Placeholder client reviews — easily editable from data.js
  reviews: {
    eyebrow: 'Client Voices',
    headingPrefix: 'Client',
    headingAccent: 'reviews',
    description: 'Feedback from freelance collaborations and web launches (placeholder entries editable in data.js).',
    items: [
      {
        id: 'review-1',
        name: 'Aravind Kumar',
        role: 'Founder, Service Studio',
        project: 'Freelance Booking Website',
        rating: 5,
        avatar: avatarOne,
        quote:
          'Loganathan delivered our booking platform ahead of schedule with an exceptionally refined interface. Clients immediately loved how effortless mobile scheduling felt.',
      },
      {
        id: 'review-2',
        name: 'Priya Nair',
        role: 'Academic Coordinator',
        project: 'ExamPro DSU & Learning Tools',
        rating: 5,
        avatar: avatarTwo,
        quote:
          'Working with Loga ML was smooth from kickoff to launch. He translated complex exam workflows into a fast, intuitive portal students adopted right away.',
      },
      {
        id: 'review-3',
        name: 'Karthik Raj',
        role: 'Clinic Operations Lead',
        project: 'Healthcare Portal',
        rating: 5,
        avatar: avatarThree,
        quote:
          'Impressive eye for detail, responsive execution, and clear communication throughout every iteration. Reliable full-stack craft from start to finish.',
      },
    ],
  },

  contact: {
    eyebrow: 'Get In Touch',
    headingPrefix: "Let's",
    headingAccent: 'Collaborate',
    description:
      "I'm always open to discussing new projects, creative ideas or opportunities to be part of your visions.",
    whatsappUrl: 'https://wa.me/917010123479',
    whatsappLabel: 'WhatsApp Direct',
    marqueePhrase: "Let's build something great together —",
    cards: [
      {
        id: 'location',
        label: 'Location',
        value: 'Bangalore, Karnataka, India',
        href: null,
        icon: 'MapPin',
      },
      {
        id: 'email',
        label: 'Email',
        value: 'loganathan082008@gmail.com',
        href: 'mailto:loganathan082008@gmail.com',
        icon: 'Mail',
      },
      {
        id: 'phone',
        label: 'Phone',
        value: '+91 7010123479',
        href: 'tel:+917010123479',
        icon: 'Phone',
      },
    ],
  },

  footer: {
    brand: 'Loga ML',
    owner: 'Loganathan M',
    tagline:
      'Building modern, user-friendly web & AI products from Vellore & Bangalore.',
    watermark: 'LOGA ML',
    quickLinks: [
      { id: 'home', label: 'Home' },
      { id: 'about', label: 'About' },
      { id: 'education', label: 'Education' },
      { id: 'skills', label: 'Skills' },
      { id: 'projects', label: 'Projects' },
      { id: 'certifications', label: 'Certifications' },
      { id: 'contact', label: 'Contact' },
    ],
    contactInfo: {
      locations: 'Vellore | Bangalore',
      phone: '+91 7010123479',
      phoneHref: 'tel:+917010123479',
      email: 'support@loganathanm.in',
      emailHref: 'mailto:support@loganathanm.in',
    },
    socials: [
      { name: 'GitHub', href: 'https://github.com/LOGANATHAN2008', icon: 'Github' },
      { name: 'LinkedIn', href: 'https://www.linkedin.com/in/loganathanm-in', icon: 'Linkedin' },
      {
        name: 'Instagram (@kutty_loga_)',
        handle: '@kutty_loga_',
        href: 'https://www.instagram.com/kutty_loga_',
        icon: 'Instagram',
      },
      {
        name: 'Instagram (@loganathanm.in)',
        handle: '@loganathanm.in',
        href: 'https://www.instagram.com/loganathanm.in',
        icon: 'Instagram',
      },
      { name: 'WhatsApp', href: 'https://wa.me/917010123479', icon: 'MessageCircle' },
    ],
    copyright: '© 2025 Loganathan M. All Rights Reserved.',
  },
};
