import type { TailorStrategyKey } from "../schema";

export interface TailorStrategyImpl {
  name: TailorStrategyKey;
  systemPrompt: string;
}
