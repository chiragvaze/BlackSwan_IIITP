import { describe, expect, it } from "vitest";
import { calculateGrowthScoreClient } from "@/features/analytics/growthScore";

describe("growth score client helper", () => {
  it("matches PRD weights", () => {
    expect(
      calculateGrowthScoreClient({
        habits: 100,
        consistency: 0,
        learning_progress: 0,
        reflection: 0,
        goal_completion: 0,
      })
    ).toBe(35);
  });
});
