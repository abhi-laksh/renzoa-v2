export type ResumeBasics = {
  name: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  links: { label: string; url: string }[];
};

export type WorkItem = {
  id: string;
  company: string;
  role: string;
  period: string;
  bullets: string[];
};

export type EducationItem = {
  id: string;
  school: string;
  degree: string;
  period: string;
  detail: string;
};

export type ProjectItem = {
  id: string;
  name: string;
  description: string;
  link: string;
};

export type Resume = {
  id: string;
  title: string;
  basics: ResumeBasics;
  summary: string;
  work: WorkItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
};

export const sampleResume: Resume = {
  id: "1",
  title: "Senior Frontend — Stripe",
  basics: {
    name: "Alex Carter",
    headline: "Senior Frontend Engineer · Payments",
    location: "San Francisco, CA",
    email: "alex@carter.dev",
    phone: "+1 (415) 555-0142",
    links: [
      { label: "linkedin.com/in/alexcarter", url: "https://linkedin.com/in/alexcarter" },
      { label: "github.com/alexcarter", url: "https://github.com/alexcarter" },
    ],
  },
  summary:
    "Frontend engineer with 8+ years shipping high-trust payment surfaces. Specialise in TypeScript, design systems, and edge rendering. Comfortable owning a product line end-to-end.",
  work: [
    {
      id: "w1",
      company: "Stripe",
      role: "Senior Frontend Engineer",
      period: "2022 — Now",
      bullets: [
        "Led TypeScript migration across a 60K-LOC checkout app, cutting payment errors 22% and shipping ahead of schedule.",
        "Owned the frontend design system used by 40+ engineers; reduced ticket churn 31% in the first quarter.",
        "Authored ATS-grade documentation across 12 microservices, removing onboarding bottlenecks for new hires.",
      ],
    },
    {
      id: "w2",
      company: "Vercel",
      role: "Frontend Engineer",
      period: "2020 — 2022",
      bullets: [
        "Shipped the new dashboard navigation used by 4M monthly devs; reduced task time 18%.",
        "Co-authored the early Edge SSR pattern adopted across the platform.",
      ],
    },
  ],
  education: [
    {
      id: "e1",
      school: "University of Waterloo",
      degree: "BSc, Computer Science",
      period: "2014 — 2018",
      detail: "Honours · GPA 3.9",
    },
  ],
  skills: ["TypeScript", "React", "Next.js", "Stripe", "Edge SSR", "Design Systems", "tRPC", "Zod"],
  projects: [
    {
      id: "p1",
      name: "edge-pdf",
      description: "Open-source PDF renderer for Cloudflare Workers (1.2k stars).",
      link: "github.com/alexcarter/edge-pdf",
    },
  ],
};
