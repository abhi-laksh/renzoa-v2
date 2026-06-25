import type { TailorStrategyName } from "../schema";

export interface TailorStrategyImpl {
  name: TailorStrategyName;
  systemPrompt: string;
}
