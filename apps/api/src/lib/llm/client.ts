import Anthropic from "@anthropic-ai/sdk";

export function createLlmClient(apiKey: string): Anthropic {
  return new Anthropic({ apiKey });
}

export interface GenerateStructuredOutputOptions {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}

export async function generateStructuredOutput(
  client: Anthropic,
  options: GenerateStructuredOutputOptions,
): Promise<string> {
  const { systemPrompt, userPrompt, maxTokens = 4096, temperature = 0 } = options;

  const message = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: maxTokens,
    temperature,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const block = message.content[0];
  if (!block || block.type !== "text") {
    throw new Error("LLM returned unexpected content type.");
  }

  return block.text;
}
