import type { ResumeJson } from "../../schema/resume";

export const sampleResumeJson: ResumeJson = {
  basics: {
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1-555-0100",
    location: "San Francisco, CA",
    summary: "Senior software engineer with 8 years of experience.",
    linkedin: "https://linkedin.com/in/janesmith",
  },
  work: [
    {
      company: "Acme Corp",
      title: "Senior Engineer",
      startDate: "2020-01",
      endDate: "2023-06",
      highlights: ["Built distributed systems", "Led team of 5"],
    },
    {
      company: "Startup Inc",
      title: "Software Engineer",
      startDate: "2017-03",
      endDate: "2019-12",
    },
  ],
  education: [
    {
      institution: "MIT",
      area: "Computer Science",
      studyType: "Bachelor",
      startDate: "2012-09",
      endDate: "2016-05",
    },
  ],
  skills: [
    { name: "TypeScript", keywords: ["Node.js", "React"] },
    { name: "Databases", keywords: ["PostgreSQL", "Redis"] },
  ],
};

export const partialResumeJson: ResumeJson = {
  basics: { name: "John Partial", email: "john@example.com" },
  work: [],
  education: [],
  skills: [],
};
