import type { QaStrategy } from "../schema";
import { behaviouralStrategy } from "./behavioural";
import { technicalStrategy } from "./technical";
import { systemDesignStrategy } from "./system-design";
import type { QaStrategyImpl } from "./types";

export type { QaStrategyImpl } from "./types";

export const qaStrategyRegistry: Record<QaStrategy, QaStrategyImpl> = {
  behavioural: behaviouralStrategy,
  technical: technicalStrategy,
  "system-design": systemDesignStrategy,
};

export function selectQaStrategy(name: QaStrategy): QaStrategyImpl {
  return qaStrategyRegistry[name];
}
