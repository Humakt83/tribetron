import { z } from 'zod';

export const campaignSchema = z.object({
  scenarios: z.array(z.string()),
});

const cell = z.object({ object: z.string() });
const rows = z.array(z.array(cell));

const venture = z.object({
  type: z.literal('venture'),
  story: z.string().optional(),
  rows,
  reward: z.number().optional(),
});

const mazeBattle = z.object({
  type: z.literal('battle'),
  story: z.string().optional(),
  rows,
  maxRoster: z.number(),
  reward: z.number(),
  opponentTeamName: z.string(),
  opponent: z.string().optional(),
  rounds: z.number(),
});

/** Legacy scenarios without a type field: an arena battle against a roster. */
const arena = z.object({
  type: z.literal('arena'),
  reward: z.number(),
  areaWidth: z.number(),
  areaHeight: z.number(),
  maxRoster: z.number(),
  rounds: z.number(),
  rosterOpponent: z.array(z.string()),
  opponentTeamName: z.string(),
  opponent: z.string().optional(),
  levelup: z.boolean().optional(),
  traps: z.array(z.string()).optional(),
});

const chess = z.object({
  type: z.literal('chess'),
  reward: z.number(),
  aiOnBlack: z.boolean(),
});

const conquest = z.object({
  type: z.literal('conquest'),
  reward: z.number(),
  width: z.number(),
  height: z.number(),
});

const pairs = z.object({
  type: z.literal('pairs'),
  reward: z.number(),
  maxClicks: z.number(),
  pairs: z.number(),
});

export const scenarioSchema = z.preprocess(
  (raw) =>
    raw && typeof raw === 'object' && !('type' in raw) ? { ...raw, type: 'arena' } : raw,
  z.discriminatedUnion('type', [venture, mazeBattle, arena, chess, conquest, pairs]),
);

export type CampaignData = z.infer<typeof campaignSchema>;
export type Scenario = z.infer<typeof scenarioSchema>;

/** Saves written by the old build have no saveVersion field (treated as version 1). Extra legacy fields are ignored. */
export const savedPlayerSchema = z.object({
  saveVersion: z.number().int().optional(),
  name: z.string(),
  money: z.number(),
  level: z.number(),
  team: z.object({
    name: z.string(),
    robots: z.array(z.object({ typeName: z.string(), currentHealth: z.number() })),
  }),
});

export const savedCampaignSchema = z.object({
  saveVersion: z.number().int().optional(),
  scenarios: z.array(z.string()),
  currentScenario: z.string(),
});

export type SavedPlayerData = z.infer<typeof savedPlayerSchema>;
export type SavedCampaignData = z.infer<typeof savedCampaignSchema>;
