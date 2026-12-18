import type { Campaign } from './campaign';
import { loadCampaign } from './campaign';
import { loadPlayer, type Player } from './player';
import { savedCampaignSchema, savedPlayerSchema } from './schemas';
import type { RobotFactory } from './types';

export const SAVENAME_PLAYER = 'tribetronSave.player';
export const SAVENAME_CAMPAIGN = 'tribetronSave.campaign';
/** Version 1 is the old AngularJS build, which wrote no version field. */
export const CURRENT_SAVE_VERSION = 2;

/** Saves the player and campaign. Mirrors legacy: clears storage, then writes both keys. */
export function save(player: Player, campaign: Campaign): void {
  localStorage.clear();
  const seen: unknown[] = [];
  const playerJson = JSON.stringify(
    { saveVersion: CURRENT_SAVE_VERSION, ...player },
    (_key, val: unknown) => {
      if (val !== null && typeof val === 'object') {
        if (seen.includes(val)) return undefined;
        seen.push(val);
      }
      return val;
    },
  );
  localStorage.setItem(SAVENAME_PLAYER, playerJson);
  localStorage.setItem(
    SAVENAME_CAMPAIGN,
    JSON.stringify({ saveVersion: CURRENT_SAVE_VERSION, ...campaign }),
  );
}

function parseJson(key: string): unknown {
  const raw = localStorage.getItem(key);
  if (raw === null) throw new Error(`Save data missing: ${key}`);
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Save data corrupt (invalid JSON): ${key}`);
  }
}

function checkVersion(key: string, data: unknown): void {
  const version =
    data && typeof data === 'object' && 'saveVersion' in data
      ? (data as { saveVersion: unknown }).saveVersion
      : 1;
  if (!Number.isInteger(version) || (version as number) < 1 || (version as number) > CURRENT_SAVE_VERSION) {
    throw new Error(`Unsupported save version ${String(version)} in ${key}`);
  }
}

function parseSave<T>(
  key: string,
  schema: { safeParse(v: unknown): { success: true; data: T } | { success: false } },
): T {
  const data = parseJson(key);
  checkVersion(key, data);
  const result = schema.safeParse(data);
  if (!result.success) throw new Error(`Save data corrupt (invalid shape): ${key}`);
  // Migration v1 -> v2: the payload shape is unchanged, only the version field was added.
  return result.data;
}

/** Loads the save from localStorage into the player and campaign services. */
export function load(
  factory: RobotFactory,
  robotTypeNames: readonly string[] = [],
): { player: Player; campaign: Campaign } {
  const savedPlayer = parseSave(SAVENAME_PLAYER, savedPlayerSchema);
  const savedCampaign = parseSave(SAVENAME_CAMPAIGN, savedCampaignSchema);
  const player = loadPlayer(savedPlayer, factory, robotTypeNames);
  const campaign = loadCampaign(savedCampaign);
  return { player, campaign };
}

export function isThereNoSave(): boolean {
  return localStorage.getItem(SAVENAME_PLAYER) === null;
}
