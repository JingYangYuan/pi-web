import type { ThinkingLevel } from "@earendil-works/pi-agent-core";

export type { ThinkingLevel };

// pi-ai's MODEL_THINKING_LEVELS, spelled out so client code can use it
// without loading pi's schema module; thinking-levels.test.mjs keeps the two equal.
export const THINKING_LEVELS: readonly ThinkingLevel[] = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];

const THINKING_LEVEL_SET: ReadonlySet<string> = new Set(THINKING_LEVELS);

export function isThinkingLevel(value: unknown): value is ThinkingLevel {
  return typeof value === "string" && THINKING_LEVEL_SET.has(value);
}

/**
 * The levels a model can actually use.
 *
 * `thinkingLevelMap[level] === null` is pi's way of saying the model cannot do
 * that level; every other level stays, including `xhigh` and `max`, which a
 * provider maps to its own effort name. A model without a map takes the full
 * set. Shared by the settings routes and the Settings panel, which offer the
 * same choices.
 */
export function thinkingLevelChoices(
  levelMap?: Record<string, string | null> | null,
): ThinkingLevel[] {
  return THINKING_LEVELS.filter((level) => levelMap?.[level] !== null);
}
