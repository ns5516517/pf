export type StationId =
  | "home"
  | "about"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "achievements"
  | "gallery"
  | "contact";

export interface ProfileInfo {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  shortTagline: string;
  email: string;
  phone: string;
  phoneHref: string;
  portraitSrc: string;
  fullPhotoSrc: string;
}

export const PROFILE: ProfileInfo = {
  name: "Navdeep Singh",
  firstName: "Navdeep",
  lastName: "Singh",
  role: "Full-Stack Developer · Frontend & Next.js",
  shortTagline:
    "Full-stack developer specializing in frontend, Next.js (RSC, SSR, PPR), smooth animations, API binding, and backend integration.",
  email: "ns5516517@gmail.com",
  phone: "7814150136",
  phoneHref: "tel:7814150136",
  portraitSrc: "/me.png",
  fullPhotoSrc: "/full.png",
};

export interface CaseStudyItem {
  id: string;
  title: string;
  role: string;
  period: string;
  summary: string;
  caseStudy: string;
  liveUrl?: string;
  seeAlso?: { label: string; stationId: StationId };
}

export interface SkillGroup {
  heading: string;
  items: { id: string; label: string; usedIn: string; color: "cyan" | "pink" }[];
}

export interface GalleryItem {
  id: string;
  title: string;
  tag: string;
  aspect: string;
  tint: string;
  caption: string;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
}

export interface StationData {
  index: number;
  id: StationId;
  title: string;
  boardLabel: string; // max 12 uppercase chars for split-flap display
  platformLabel: string;
  nextLabel: string;
  nextStationId: StationId;
  trackU: number; // position along closed railway loop [0..1)
  sideOffset: number; // signed offset: even index LEFT (-), odd index RIGHT (+)
  icon: StationId;
  labelBadges: string[];
  subtitle?: string;
  description?: string;
  interests?: string[];
  educationItems?: {
    school: string;
    degree: string;
    meta: string;
    note?: string;
    stats: { label: string; value: string }[];
  }[];
  experienceItems?: CaseStudyItem[];
  projectItems?: CaseStudyItem[];
  skillGroups?: SkillGroup[];
  achievementItems?: { heading: string; bullets: string[] }[];
  galleryItems?: GalleryItem[];
}

export const SPLINE_SCENE_URL =
  "https://prod.spline.design/JAYeDwskYkSO5qvz/scene.splinecode";

export const STATIONS: StationData[] = [
  {
    index: 0,
    id: "home",
    title: "Home Station",
    boardLabel: "HOME STATION",
    platformLabel: "PLATFORM 0",
    nextLabel: "Continue journey to About",
    nextStationId: "about",
    trackU: 0 / 9,
    sideOffset: -0.94,
    icon: "home",
    labelBadges: ["Home Station"],
    subtitle: "Navdeep Singh",
    description:
      "Full-stack developer focused on crafting fast, animated frontend experiences with Next.js, React, and TypeScript—backed by solid API binding and server-side knowledge.",
  },
  {
    index: 1,
    id: "about",
    title: "About me",
    boardLabel: "ABOUT ME",
    platformLabel: "PLATFORM 1",
    nextLabel: "Continue journey to Education",
    nextStationId: "education",
    trackU: 1 / 9,
    sideOffset: 0.94,
    icon: "about",
    labelBadges: ["About me"],
    description:
      "I'm Navdeep Singh, a full-stack developer who specializes in frontend engineering and Next.js. I love turning ideas into crisp, responsive interfaces with thoughtful animations, clean TypeScript architecture, and seamless API binding—while staying comfortable working across backend logic, rendering strategies (RSC, SSR, PPR), and production deployments on Vercel.",
    interests: [
      "Frontend & Next.js",
      "UI Animations",
      "API Binding",
      "RSC · SSR · PPR",
      "Backend Integration",
      "Performance",
    ],
  },
  {
    index: 2,
    id: "education",
    title: "Education",
    boardLabel: "EDUCATION",
    platformLabel: "PLATFORM 2",
    nextLabel: "Continue journey to Experience",
    nextStationId: "experience",
    trackU: 2 / 9,
    sideOffset: -0.96,
    icon: "education",
    labelBadges: ["Education"],
    educationItems: [
      {
        school: "Bachelor of Computer Applications (BCA)",
        degree: "Undergraduate Degree · Computer Applications",
        meta: "Higher Education",
        stats: [{ label: "CGPA", value: "83" }],
      },
      {
        school: "12th Grade — Science",
        degree: "Senior Secondary Education",
        meta: "Science Stream",
        stats: [{ label: "SCORE", value: "71%" }],
      },
      {
        school: "10th Grade",
        degree: "Secondary Education",
        meta: "High School",
        stats: [{ label: "SCORE", value: "90%" }],
      },
    ],
  },
  {
    index: 3,
    id: "experience",
    title: "Experience",
    boardLabel: "EXPERIENCE",
    platformLabel: "PLATFORM 3",
    nextLabel: "Continue journey to Projects",
    nextStationId: "projects",
    trackU: 3 / 9,
    sideOffset: 0.96,
    icon: "experience",
    labelBadges: ["Next.js UI", "API & Backend", "Workflow"],
    experienceItems: [
      {
        id: "exp-1",
        title: "Frontend & Next.js Engineering",
        role: "Full-Stack Developer · Frontend Specialist",
        period: "Core Practice · Production UI",
        summary:
          "Designing and building responsive web applications with React, Next.js, and TypeScript—combining clean component architecture with smooth, expressive animations.",
        caseStudy:
          "I pick the right Next.js rendering mode per route—React Server Components (RSC) to shrink client bundles, SSR for fresh request-time data, and Partial Prerendering (PPR) to keep static shells instant while streaming dynamic sections.",
        seeAlso: { label: "ADMR Technologies", stationId: "projects" },
      },
      {
        id: "exp-2",
        title: "API Binding & Backend Integration",
        role: "End-to-End Feature Delivery",
        period: "Full-Stack Capability",
        summary:
          "Connecting frontend interfaces cleanly to REST APIs with strongly typed contracts, resilient loading/error handling, and practical backend knowledge.",
        caseStudy:
          "Before wiring UI states, I verify endpoints, payloads, headers, and edge cases in Postman—ensuring smooth data flow, proper validation feedback, and reliable debugging with browser DevTools.",
      },
      {
        id: "exp-3",
        title: "Shipping, Version Control & Tooling",
        role: "Git · GitHub · Vercel · DevTools",
        period: "Daily Workflow",
        summary:
          "Managing clean repositories with Git and GitHub, iterating fast inside VS Code, profiling layout/network performance in DevTools, and deploying smoothly via Vercel.",
        caseStudy:
          "Every build is structured for maintainability—clear commit history, type-checked code, lint-clean pulls, and fast preview/production deploys on Vercel.",
      },
    ],
  },
  {
    index: 4,
    id: "projects",
    title: "Projects",
    boardLabel: "PROJECTS",
    platformLabel: "PLATFORM 4",
    nextLabel: "Continue journey to Skills",
    nextStationId: "skills",
    trackU: 4 / 9,
    sideOffset: -0.94,
    icon: "projects",
    labelBadges: ["ADMR Tech", "House of Shahana", "Mirzana", "Storia"],
    projectItems: [
      {
        id: "proj-1",
        title: "ADMR Technologies",
        role: "Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lenis",
        period: "Multi-Page Agency Website",
        summary:
          "Modern website for an integrated marketing and communications agency showcasing six service verticals—Digital Marketing, Brand Strategy & Creatives, Media Planning & Buying, Public Relations, Celebrity & Influencer, and Event Management—with smooth scrolling and rich motion.",
        caseStudy:
          "Built with the Next.js App Router, dynamic vertical detail routes (/verticals/[slug]), Embla Carousel, Base UI/shadcn components, and custom animation primitives including velocity marquees, pixel reveals, number rolls, text morphing, glass surfaces, variable-weight typography, parallax contact views, and custom preloaders. Also includes dynamic Open Graph and Twitter image generation.",
        liveUrl: "https://admr-techs.vercel.app/",
        seeAlso: { label: "Frontend & Next.js Engineering", stationId: "experience" },
      },
      {
        id: "proj-2",
        title: "House of Shahana",
        role: "Next.js · Bridal Couture Showcase & Storefront",
        period: "Luxury Fashion Website",
        summary:
          "Editorial bridal lehenga and couture website built with Next.js, highlighting curated collections including The Bridal Edit, The Mehfil Edit, Luxe Formals, and Festive Tales with direct WhatsApp concierge actions.",
        caseStudy:
          "Features dynamic /product/[slug] pages, video storytelling for the Ik Kudi collection, Brides of Shahana gallery, testimonials, blog, appointment/inquiry flows, and policy pages—crafted for high-visual bridal browsing.",
        liveUrl: "https://www.houseofshahana.com/",
      },
      {
        id: "proj-3",
        title: "Mirzana Admin",
        role: "Private Project",
        period: "Private Repository",
        summary:
          "Admin dashboard project contributed under a private repository. Full code walkthrough and feature breakdown available on request.",
        caseStudy:
          "Repository access is private, so source links are omitted. Happy to discuss architecture, UI flows, and implementation details directly via email or call.",
      },
      {
        id: "proj-4",
        title: "Storia",
        role: "Private Project",
        period: "Private Repository",
        summary:
          "Web application project contributed under a private repository. Full code walkthrough and feature breakdown available on request.",
        caseStudy:
          "Repository access is private, so source links are omitted. Happy to discuss architecture, animations, and implementation details directly via email or call.",
      },
      {
        id: "proj-5",
        title: "Storia AI",
        role: "Private Project",
        period: "Private Repository",
        summary:
          "AI-focused project contributed under a private repository. Full code walkthrough and feature breakdown available on request.",
        caseStudy:
          "Repository access is private, so source links are omitted. Happy to discuss integration flows, frontend experience, and implementation details directly via email or call.",
      },
    ],
  },
  {
    index: 5,
    id: "skills",
    title: "Skills",
    boardLabel: "SKILLS",
    platformLabel: "PLATFORM 5",
    nextLabel: "Continue journey to Achievements",
    nextStationId: "achievements",
    trackU: 5 / 9,
    sideOffset: 0.96,
    icon: "skills",
    labelBadges: ["Skills"],
    description: "Pick a skill chip to illuminate its crystal in the garden.",
    skillGroups: [
      {
        heading: "Core Frontend & Next.js",
        items: [
          { id: "sk-1", label: "TypeScript", usedIn: "Type-safe UI & APIs", color: "cyan" },
          { id: "sk-2", label: "React", usedIn: "Component architecture", color: "pink" },
          { id: "sk-3", label: "Next.js", usedIn: "Full-stack framework", color: "cyan" },
          { id: "sk-4", label: "RSC", usedIn: "Server Components", color: "pink" },
          { id: "sk-5", label: "SSR", usedIn: "Server-Side Rendering", color: "cyan" },
          { id: "sk-6", label: "PPR", usedIn: "Partial Prerendering", color: "pink" },
        ],
      },
      {
        heading: "Animations, APIs & Backend",
        items: [
          { id: "sk-7", label: "UI Animations", usedIn: "Fluid motion & transitions", color: "cyan" },
          { id: "sk-8", label: "API Binding", usedIn: "REST & typed data fetching", color: "pink" },
          { id: "sk-9", label: "Backend Knowledge", usedIn: "Routes, auth & server logic", color: "cyan" },
          { id: "sk-10", label: "Responsive UI", usedIn: "Mobile-first layouts", color: "pink" },
        ],
      },
      {
        heading: "Deployment & Developer Tools",
        items: [
          { id: "sk-11", label: "Vercel", usedIn: "Production deployments", color: "cyan" },
          { id: "sk-12", label: "Git & GitHub", usedIn: "Branching & collaboration", color: "pink" },
          { id: "sk-13", label: "VS Code", usedIn: "Primary dev environment", color: "cyan" },
          { id: "sk-14", label: "Postman", usedIn: "API testing & contracts", color: "pink" },
          { id: "sk-15", label: "DevTools", usedIn: "Debugging & profiling", color: "cyan" },
        ],
      },
    ],
  },
  {
    index: 6,
    id: "achievements",
    title: "Strengths & Highlights",
    boardLabel: "ACHIEVEMENTS",
    platformLabel: "PLATFORM 6",
    nextLabel: "Continue journey to Gallery",
    nextStationId: "gallery",
    trackU: 6 / 9,
    sideOffset: -0.94,
    icon: "achievements",
    labelBadges: ["Highlights"],
    achievementItems: [
      {
        heading: "Next.js Rendering Mastery",
        bullets: [
          "Comfortable choosing between RSC, SSR, and PPR for optimal UX",
          "Clean separation of server data logic and interactive client UI",
          "TypeScript-first codebases built for long-term readability",
        ],
      },
      {
        heading: "Animation & Visual Craft",
        bullets: [
          "Eye for smooth transitions, timing curves, and micro-interactions",
          "Responsive glassmorphism and polished multi-device layouts",
        ],
      },
      {
        heading: "Full-Stack API Confidence",
        bullets: [
          "Strong API binding habits covering loading, empty, and error states",
          "Solid backend understanding backed by Postman request verification",
        ],
      },
      {
        heading: "Reliable Delivery Workflow",
        bullets: [
          "Git & GitHub workflows with clean diffs and organized history",
          "Fast Vercel deployments paired with thorough DevTools debugging",
        ],
      },
    ],
  },
  {
    index: 7,
    id: "gallery",
    title: "Gallery",
    boardLabel: "GALLERY",
    platformLabel: "PLATFORM 7",
    nextLabel: "Continue journey to Contact",
    nextStationId: "contact",
    trackU: 7 / 9,
    sideOffset: 0.96,
    icon: "gallery",
    labelBadges: ["Gallery"],
    galleryItems: [
      {
        id: "g-1",
        title: "Navdeep Singh — Portrait",
        tag: "PORTRAIT",
        aspect: "1 / 1",
        tint: "rgba(58, 162, 171, 0.24)",
        caption: "Navdeep Singh — Full-Stack Developer specializing in Frontend & Next.js.",
        imageSrc: "/me.png",
        imageAlt: "Portrait of Navdeep Singh",
        imagePosition: "object-top",
      },
      {
        id: "g-2",
        title: "Navdeep Singh — Full Shot",
        tag: "PROFILE",
        aspect: "1 / 1",
        tint: "rgba(139, 198, 72, 0.22)",
        caption: "Full-body portrait of Navdeep Singh.",
        imageSrc: "/full.png",
        imageAlt: "Full-body photo of Navdeep Singh",
        imagePosition: "object-top",
      },
      {
        id: "g-3",
        title: "RSC · SSR · PPR",
        tag: "NEXT.JS",
        aspect: "1 / 1",
        tint: "rgba(226, 125, 166, 0.22)",
        caption: "Modern Next.js rendering architecture combining Server Components, SSR, and Partial Prerendering.",
      },
      {
        id: "g-4",
        title: "UI Motion & Polish",
        tag: "ANIMATION",
        aspect: "1 / 1",
        tint: "rgba(228, 201, 146, 0.2)",
        caption: "Crafting responsive, animated interfaces with smooth transitions and crisp visual feedback.",
      },
      {
        id: "g-5",
        title: "API & Backend Flow",
        tag: "INTEGRATION",
        aspect: "1 / 1",
        tint: "rgba(122, 134, 210, 0.24)",
        caption: "Type-safe API binding tested with Postman and paired with solid backend knowledge.",
      },
      {
        id: "g-6",
        title: "Vercel · Git · DevTools",
        tag: "TOOLING",
        aspect: "1 / 1",
        tint: "rgba(217, 104, 87, 0.22)",
        caption: "Shipping reliably with Git, GitHub, VS Code, browser DevTools, and Vercel deployments.",
      },
    ],
  },
  {
    index: 8,
    id: "contact",
    title: "Contact",
    boardLabel: "CONTACT",
    platformLabel: "PLATFORM 8",
    nextLabel: "Continue journey to Home Station",
    nextStationId: "home",
    trackU: 8 / 9,
    sideOffset: -0.94,
    icon: "contact",
    labelBadges: ["Contact"],
    description: "Let's build something fast, polished, and memorable together.",
  },
];
