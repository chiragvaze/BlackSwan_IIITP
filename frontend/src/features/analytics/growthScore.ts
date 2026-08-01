export type GrowthComponents = {
  habits: number;
  consistency: number;
  learning_progress: number;
  reflection: number;
  goal_completion: number;
};

const WEIGHTS: GrowthComponents = {
  habits: 0.35,
  consistency: 0.25,
  learning_progress: 0.2,
  reflection: 0.1,
  goal_completion: 0.1,
};

export function calculateGrowthScoreClient(components: GrowthComponents): number {
  let total = 0;
  (Object.keys(WEIGHTS) as (keyof GrowthComponents)[]).forEach((key) => {
    const value = Math.max(0, Math.min(100, components[key] ?? 0));
    total += value * WEIGHTS[key];
  });
  return Math.round(total * 100) / 100;
}
