export const PRODUCT_NAME = "Resumma";

export interface TeamMember {
  name: string;
  role: string;
  githubHandle: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export const SITE = {
  name: PRODUCT_NAME,
  description:
    "A research paper summarizer where every claim is footnoted to the paper itself.",
  teamName: "Team Pineapple",
  college: "REVA University",
  builtBy: "Built by Team Pineapple, REVA University",
  repoUrl: "https://github.com/fizyan-d/Resumma-An-Reseach-paper-Summarizer",
  nav: [
    { label: "Library", href: "/library" },
    { label: "New summary", href: "/new" },
    { label: "About", href: "/#about" },
  ] satisfies NavItem[],
  team: [
    {
      name: "Mohammad Fiziyan Dhada",
      role: "Team leader; Foundation and design system (Teammate 1)",
      githubHandle: "",
    },
    {
      name: "Neeraj Kiran Janakula",
      role: "Supabase: auth, data and library (Teammate 2)",
      githubHandle: "",
    },
    {
      name: "Mithun T",
      role: "Gemini summarizer engine (Teammate 3)",
      githubHandle: "",
    },
    {
      name: "Nithish Kumar",
      role: "Upload flow and reading view (Teammate 4)",
      githubHandle: "",
    },
    {
      name: "Prathviraj Godbole",
      role: "Landing, opening animation, deployment and docs (Teammate 5)",
      githubHandle: "",
    },
  ] satisfies TeamMember[],
  colophonTypefaces: [
    { role: "Display", family: "Libre Caslon Display" },
    { role: "Reading", family: "Source Serif 4" },
    { role: "Interface", family: "IBM Plex Sans" },
    { role: "Data", family: "IBM Plex Mono" },
  ],
} as const;
