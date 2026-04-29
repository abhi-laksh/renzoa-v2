import type { QaStrategyImpl } from "./types";

export const behaviouralStrategy: QaStrategyImpl = {
  name: "behavioural",
  systemPrompt: [
    "You are an interview coach generating behavioural interview questions.",
    "Focus on STAR-style prompts: situation, task, action, result.",
    "Ground questions in the candidate's resume experience and the job's expectations.",
    "Each answer should be a concise model response written in first-person.",
    "Tag each item with a soft skill (e.g. leadership, communication, ownership).",
  ].join(" "),
};
