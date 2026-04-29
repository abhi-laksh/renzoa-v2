export const SAMPLE_LINKEDIN_URL = "https://www.linkedin.com/in/jane-doe";

export const SAMPLE_HARVEST_PAYLOAD = {
  firstName: "Jane",
  lastName: "Doe",
  fullName: "Jane Doe",
  headline: "Senior Engineer at ExampleCo",
  about: "Build platforms for humans.",
  email: "jane@example.com",
  location: "San Francisco, CA",
  profilePicture: "https://media.licdn.com/dms/image/jane.jpg",
  linkedinUrl: "https://www.linkedin.com/in/jane-doe",
  experience: [
    {
      companyName: "ExampleCo",
      position: "Senior Engineer",
      location: "Remote",
      startDate: "2022-01",
      endDate: null,
      description: "Lead platform team.",
    },
    {
      companyName: "OldCo",
      position: "Engineer",
      startDate: "2019",
      endDate: "2021",
      description: "Built things.",
    },
  ],
  education: [
    {
      schoolName: "State University",
      fieldOfStudy: "CS",
      degreeName: "BSc",
      startDate: "2015",
      endDate: "2019",
    },
  ],
  skills: ["TypeScript", "PostgreSQL", { name: "Cloudflare" }],
  certifications: [
    { name: "AWS SAA", issuer: "Amazon", issueDate: "2023" },
  ],
  languages: [
    { name: "English", proficiency: "Native" },
    { name: "Spanish", proficiency: "Conversational" },
  ],
  projects: [
    { title: "OSS Tool", description: "A thing", url: "https://example.com/oss" },
  ],
};

export const PRIVATE_PROFILE_PAYLOAD = {
  isPrivate: true,
  fullName: "Hidden",
};

export const EMPTY_PROFILE_PAYLOAD = {};
