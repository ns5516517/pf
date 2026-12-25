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

export interface CaseStudyItem {
  id: string;
  title: string;
  role: string;
  period: string;
  summary: string;
  caseStudy: string;
  seeAlso?: { label: string; stationId: StationId };
}

export interface SkillGroup {
  heading: string;
  items: { id: string; label: string; usedIn: string; color: "cyan" | "pink" }[];
}

export interface GalleryPlaceholder {
  id: string;
  label: string;
  aspect: string;
  tint: string;
  caption: string;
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
  galleryItems?: GalleryPlaceholder[];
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
    subtitle: "Lorem Ipsum",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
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
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.",
    interests: ["Lorem Ipsum", "Dolor Sit", "Consectetur"],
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
        school: "Lorem Ipsum University",
        degree: "Dolor Sit Amet, Consectetur",
        meta: "0000–0000 · Adipiscing Elit",
        note: "Minor: Tempor Incididunt",
        stats: [
          { label: "METRIC A", value: "0.00" },
          { label: "METRIC B", value: "0.00" },
        ],
      },
      {
        school: "Sed Do Eiusmod Academy",
        degree: "Ut Labore Et Dolore",
        meta: "0000 · Magna Aliqua",
        stats: [
          { label: "SCORE I", value: "00.0%" },
          { label: "SCORE II", value: "00.0%" },
        ],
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
    labelBadges: ["LoremCorp", "IpsumLab", "DolorTech"],
    experienceItems: [
      {
        id: "exp-1",
        title: "Lorem Ipsum Studio",
        role: "Consectetur Adipiscing Fellow",
        period: "Month 0000 – Month 0000 · City",
        summary:
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam quis nostrud.",
        caseStudy:
          "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
        seeAlso: { label: "Lorem Project I", stationId: "projects" },
      },
      {
        id: "exp-2",
        title: "Dolor Sit Collective",
        role: "Eiusmod Tempor Lead",
        period: "Month 0000 – Month 0000",
        summary:
          "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam eaque ipsa quae ab illo inventore.",
        caseStudy:
          "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.",
      },
      {
        id: "exp-3",
        title: "Amet Systems Inc.",
        role: "Labore Et Dolore Intern",
        period: "Month 0000 – Month 0000 · Region",
        summary:
          "Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur.",
        caseStudy:
          "Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur, vel illum qui dolorem eum fugiat.",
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
    labelBadges: ["LoremPipe", "IpsumIQ"],
    projectItems: [
      {
        id: "proj-1",
        title: "Lorem Ipsum Engine",
        role: "Consectetur adipiscing elit, sed do eiusmod.",
        period: "0000",
        summary:
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
        caseStudy:
          "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.",
        seeAlso: { label: "Lorem Ipsum Studio", stationId: "experience" },
      },
      {
        id: "proj-2",
        title: "Dolor Sit Pipeline & Dashboard",
        role: "Ut labore et dolore magna aliqua.",
        period: "0000",
        summary:
          "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint et molestiae non recusandae.",
        caseStudy:
          "Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus asperiores repellat.",
        seeAlso: { label: "Amet Systems Inc.", stationId: "experience" },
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
    description: "Pick a lorem chip to illuminate its crystal in the garden.",
    skillGroups: [
      {
        heading: "Lorem and ipsum tools",
        items: [
          { id: "sk-1", label: "Lorem Pipeline", usedIn: "Used in: IpsumIQ", color: "cyan" },
          { id: "sk-2", label: "Dolor Models", usedIn: "Used in: IpsumIQ", color: "pink" },
          { id: "sk-3", label: "Sit Engineering", usedIn: "Used in: IpsumIQ", color: "cyan" },
          { id: "sk-4", label: "Amet Interface", usedIn: "Used in: IpsumIQ", color: "pink" },
          { id: "sk-5", label: "Consectetur CLI", usedIn: "Used in: IpsumIQ", color: "cyan" },
        ],
      },
      {
        heading: "Tempor and reporting",
        items: [
          { id: "sk-6", label: "Eiusmod Sheets", usedIn: "Used in: LoremPipe", color: "cyan" },
          { id: "sk-7", label: "Magna Analysis", usedIn: "Used in: LoremCorp", color: "pink" },
        ],
      },
      {
        heading: "Languages and stacks",
        items: [
          { id: "sk-8", label: "LoremScript", usedIn: "Used in: IpsumIQ", color: "cyan" },
          { id: "sk-9", label: "IpsumLang", usedIn: "Used in: Amet Systems", color: "pink" },
          { id: "sk-10", label: "Dolor++", usedIn: "Used in: LoremCorp", color: "cyan" },
          { id: "sk-11", label: "SQL Ipsum", usedIn: "Used in: LoremPipe", color: "pink" },
          { id: "sk-12", label: "Tempor Boot", usedIn: "Used in: Amet Systems", color: "cyan" },
          { id: "sk-13", label: "Adipiscing Stream", usedIn: "Used in: LoremPipe", color: "pink" },
        ],
      },
    ],
  },
  {
    index: 6,
    id: "achievements",
    title: "Achievements and Leadership",
    boardLabel: "ACHIEVEMENTS",
    platformLabel: "PLATFORM 6",
    nextLabel: "Continue journey to Gallery",
    nextStationId: "gallery",
    trackU: 6 / 9,
    sideOffset: -0.94,
    icon: "achievements",
    labelBadges: ["Achievements"],
    achievementItems: [
      {
        heading: "Lorem Ipsum Honor",
        bullets: [
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
          "Sed do eiusmod tempor incididunt ut labore et dolore",
          "Ut enim ad minim veniam quis nostrud exercitation",
        ],
      },
      {
        heading: "Dolor Sit Role",
        bullets: ["Consectetur batch '00"],
      },
      {
        heading: "Amet Hackathon",
        bullets: ["Lorem 5 finalist"],
      },
      {
        heading: "Magna Aliqua Showcase",
        bullets: ["Ipsum place, dolore qualifier"],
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
      { id: "g-1", label: "NO IMAGE", aspect: "1 / 1", tint: "rgba(58, 162, 171, 0.24)", caption: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
      { id: "g-2", label: "NO IMAGE", aspect: "1 / 1", tint: "rgba(139, 198, 72, 0.22)", caption: "Sed do eiusmod tempor incididunt ut labore et dolore." },
      { id: "g-3", label: "NO IMAGE", aspect: "1 / 1", tint: "rgba(226, 125, 166, 0.22)", caption: "Magna aliqua ut enim ad minim veniam quis." },
      { id: "g-4", label: "NO IMAGE", aspect: "1 / 1", tint: "rgba(228, 201, 146, 0.2)", caption: "Duis aute irure dolor in reprehenderit in voluptate." },
      { id: "g-5", label: "NO IMAGE", aspect: "1 / 1", tint: "rgba(122, 134, 210, 0.24)", caption: "Excepteur sint occaecat cupidatat non proident." },
      { id: "g-6", label: "NO IMAGE", aspect: "1 / 1", tint: "rgba(217, 104, 87, 0.22)", caption: "Sunt in culpa qui officia deserunt mollit anim." },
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
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  },
];
