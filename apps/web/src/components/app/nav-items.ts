import {
  LayoutDashboard,
  Upload,
  FileText,
  Briefcase,
  Mail,
  Share2 as LinkedinIcon,
  MessageCircleQuestion,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Overview of your activity and quick links.",
  },
  {
    href: "/uploads",
    label: "Uploads",
    icon: Upload,
    description: "Drop in resumes, JDs, and source documents.",
  },
  {
    href: "/resumes",
    label: "Resumes",
    icon: FileText,
    description: "Tailored resumes generated for each role.",
  },
  {
    href: "/jobs",
    label: "Jobs",
    icon: Briefcase,
    description: "Track job descriptions and applications.",
  },
  {
    href: "/cover-letters",
    label: "Cover Letters",
    icon: Mail,
    description: "Personalized cover letters per opening.",
  },
  {
    href: "/linkedin",
    label: "LinkedIn Sync",
    icon: LinkedinIcon,
    description: "Pull profile data straight from LinkedIn.",
  },
  {
    href: "/interview-qa",
    label: "Interview Q&A",
    icon: MessageCircleQuestion,
    description: "Practice common and JD-specific questions.",
  },
  {
    href: "/concepts",
    label: "Concepts",
    icon: Lightbulb,
    description: "Brush up on the ideas behind each role.",
  },
];
