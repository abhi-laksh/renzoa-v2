// Variant-specific copy / mock data. Lets each landing keep its
// distinct marketing voice without polluting the canonical content file.

export const companyLogos = [
  "Stripe",
  "Notion",
  "Linear",
  "Vercel",
  "Figma",
  "Shopify",
  "Airbnb",
  "Anthropic",
];

export const beforeAfter = {
  before: [
    "Generic “team player” bullets",
    "Same resume to every job",
    "ATS rejection at round 1",
    "3 hours per application",
    "No tailored cover letter",
  ],
  after: [
    "Bullets quantified, role-specific",
    "Resume rewritten per JD",
    "98% ATS parse pass-rate",
    "12 seconds per application",
    "Matching letter + Q&A included",
  ],
};

export const faq = [
  {
    q: "Is Renzoa free?",
    a: "Yes — completely free during beta. No credit card, no trial timer.",
  },
  {
    q: "Will it lie on my resume?",
    a: "No. Renzoa rewrites bullets you already have to match the JD, but never invents experience. You approve every change.",
  },
  {
    q: "Do recruiters hate AI resumes?",
    a: "They hate generic resumes. Tailored, accurate, ATS-clean ones are exactly what gets through. That's the gap we close.",
  },
  {
    q: "What if I don't have a LinkedIn?",
    a: "Drop your existing PDF resume. Renzoa parses it into structured data and you can edit from there.",
  },
  {
    q: "Does it work for non-tech roles?",
    a: "Yes — design, product, ops, marketing, sales, finance. Anything with a JD and bullet points.",
  },
  {
    q: "Where does my data live?",
    a: "Your data stays yours. Stored encrypted in our database, never sold, deletable anytime from settings.",
  },
];

export const story = [
  {
    chapter: "01",
    label: "Tuesday, 11:42pm",
    headline: "47 tabs open.",
    body:
      "Mira had a Google Doc resume from 2021, three half-edited copies on her desktop, and a JD she actually wanted to apply for. She was tired.",
  },
  {
    chapter: "02",
    label: "Wednesday, 8:14am",
    headline: "She signed in once.",
    body:
      "Renzoa pulled her LinkedIn into structured data. Roles, projects, skills, metrics — clean, editable, hers.",
  },
  {
    chapter: "03",
    label: "Wednesday, 8:18am",
    headline: "She pasted the JD.",
    body:
      "Twelve seconds later: a tailored resume, a matching cover letter, six likely interview questions, and concept refreshers for the gaps.",
  },
  {
    chapter: "04",
    label: "Wednesday, 8:22am",
    headline: "She hit apply.",
    body:
      "Then she opened the next JD. And the one after. Eleven applications before lunch — each one tailored, each one honest.",
  },
  {
    chapter: "05",
    label: "Three weeks later",
    headline: "Four offers.",
    body:
      "Two from companies she hadn't heard of when she started. Renzoa didn't get her hired. She did. We just removed the friction.",
  },
];

export const wallOfLove = [
  { name: "Aanya R.", role: "Product Designer", quote: "Twelve tailored apps in an hour. Two callbacks the next day. This is unfair." },
  { name: "Marcus T.", role: "Senior SWE", quote: "Finally a tool that respects how my career actually reads. Zero fluff." },
  { name: "Priya N.", role: "Data Analyst", quote: "I hated writing about myself. Renzoa wrote it better than I could." },
  { name: "Jordan K.", role: "PM @ early-stage", quote: "Got my first FAANG callback in 18 months. The JD-tailoring is unreasonably good." },
  { name: "Liam W.", role: "Backend Eng", quote: "My ATS pass rate went from ~30% to nearly perfect. That's the entire game." },
  { name: "Sara D.", role: "UX Researcher", quote: "Cover letter writes itself and it actually sounds like me. Witchcraft." },
  { name: "Diego A.", role: "DevRel", quote: "I applied to nine roles before bed. Two recruiter calls scheduled by morning." },
  { name: "Zoe M.", role: "Marketing Lead", quote: "It's the only resume tool I've ever recommended to friends. That's the bar." },
];

export const pressLogos = ["Hacker News", "Product Hunt #1", "TechCrunch", "Indie Hackers"];

export const counters = {
  users: "12,847",
  applications: "186K+",
  callbacks: "4.1×",
  parsePassRate: "98%",
};
