import Anthropic from "@anthropic-ai/sdk";

export function createLlmClient(apiKey: string) {
  return new Anthropic({ apiKey });
}

export async function generateStructuredOutput(
  client: Anthropic,
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    temperature: 0,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const block = response.content[0];

  if (!block || block.type !== "text") {
    throw new Error("LLM returned no text content");
  }

  return block.text;
}
