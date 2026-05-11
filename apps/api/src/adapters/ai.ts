export interface GenerateCoverLetterInput {
  prompt: string;
  maxOutputChars?: number;
}

export interface GenerateCoverLetterOutput {
  body: string;
}

export interface AiAdapter {
  generateCoverLetter(input: GenerateCoverLetterInput): Promise<GenerateCoverLetterOutput>;
}

export const DEFAULT_MAX_OUTPUT_CHARS = 8000;

export interface AiAdapterEnv {
  ENV: string;
}

export function createAiAdapter(env: AiAdapterEnv): AiAdapter {
  if (env.ENV === "prod") {
    return {
      async generateCoverLetter() {
        throw new Error("AI adapter not configured for prod — wire real provider before deploy");
      },
    };
  }
  return {
    async generateCoverLetter({ maxOutputChars = DEFAULT_MAX_OUTPUT_CHARS }) {
      const body = [
        "Dear Hiring Team,",
        "",
        "I am writing to express my interest in the role. My background aligns with the requirements described.",
        "",
        "Thank you for your consideration.",
        "",
        "Sincerely,",
        "[Candidate]",
      ]
        .join("\n")
        .slice(0, maxOutputChars);
      return { body };
    },
  };
}
