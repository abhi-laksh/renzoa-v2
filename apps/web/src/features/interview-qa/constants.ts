import type { LucideIcon } from "lucide-react";
import { MessageCircleQuestion, Sparkles } from "lucide-react";

export type QaStrategy = "behavioural" | "technical" | "system-design";

export const QA_STRATEGIES: ReadonlyArray<{
  value: QaStrategy;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    value: "behavioural",
    label: "Behavioural",
    description: "STAR-style stories from your resume.",
    icon: MessageCircleQuestion,
  },
  {
    value: "technical",
    label: "Technical",
    description: "Role-specific technical depth questions.",
    icon: Sparkles,
  },
  {
    value: "system-design",
    label: "System Design",
    description: "High-level architecture and trade-offs.",
    icon: Sparkles,
  },
];

export const STRATEGY_LABEL: Record<QaStrategy, string> = {
  behavioural: "Behavioural",
  technical: "Technical",
  "system-design": "System Design",
};
