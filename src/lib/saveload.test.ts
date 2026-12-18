import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as campaignService from './campaign';
import * as playerService from './player';
import { createRobotRegistry } from './robots/registry';
import { noGraphics } from './robots/graphics';
import fixtureRaw from '../../spec/fixtures/save-v1.json?raw';
import {
  CURRENT_SAVE_VERSION,
  SAVENAME_CAMPAIGN,
  SAVENAME_PLAYER,
  isThereNoSave,
  load,
  save,
} from './saveload';

const fixture = JSON.parse(fixtureRaw) as Record<string, string>;
const factory = () => createRobotRegistry({ graphics: noGraphics, scheduler: () => undefined });

describe('saveload', () => {
  beforeEach(() => {
    localStorage.clear();
    playerService.reset();
    campaignService.reset();
  });
  afterEach(() => localStorage.clear());

  it('uses the legacy storage keys', () => {
    expect(SAVENAME_PLAYER).toEqual('tribetronSave.player');
    expect(SAVENAME_CAMPAIGN).toEqual('tribetronSave.campaign');
  });

  describe('save captured from the old build (v1)', () => {
    beforeEach(() => {
      localStorage.setItem(SAVENAME_PLAYER, fixture[SAVENAME_PLAYER]);
      localStorage.setItem(SAVENAME_CAMPAIGN, fixture[SAVENAME_CAMPAIGN]);
    });

    it('is detected as a save', () => {
      expect(isThereNoSave()).toBe(false);
    });

    it('restores the player and roster', () => {
      const { player } = load(factory());
      expect(player.name).toEqual('Fixture');
      expect(player.money).toEqual(57);
      expect(player.level).toEqual(4);
      expect(player.team.name).toEqual('Fixtures');
      expect(player.team.robots.map((bot) => bot.type.typeName)).toEqual([
        'hunter',
        'medic',
        'totter',
      ]);
      expect(player.team.robots.map((bot) => bot.currentHealth)).toEqual([10, 3, 5]);
      expect(playerService.getPlayer()).toBe(player);
    });

    it('restores the campaign', () => {
      const { campaign } = load(factory());
      expect(campaign.scenarios).toHaveLength(42);
      expect(campaign.scenarios[0]).toEqual('HereItBegins');
      expect(campaign.scenarios.indexOf(campaign.currentScenario)).toEqual(6);
      expect(campaign.loaded).toBe(true);
      expect(campaignService.getCampaign()).toBe(campaign);
    });
  });

  it('reports no save when storage is empty', () => {
    expect(isThereNoSave()).toBe(true);
  });

  it('round trips a saved game and writes the version', () => {
    const player = playerService.createPlayer('Rita', 'Rounders', factory());
    player.levelUp();
    player.money = 12;
    const bot = factory().createRobotUsingTypeName('medic');
    bot.currentHealth = 2;
    player.team.addBot(bot);
    const campaign = campaignService.createCampaign({ scenarios: ['a', 'b', 'c'] });
    campaign.advanceCampaign();
    localStorage.setItem('stale', 'x');

    save(player, campaign);

    expect(Object.keys(localStorage).sort()).toEqual([SAVENAME_CAMPAIGN, SAVENAME_PLAYER]);
    expect(JSON.parse(localStorage.getItem(SAVENAME_PLAYER) ?? '').saveVersion).toEqual(
      CURRENT_SAVE_VERSION,
    );
    expect(JSON.parse(localStorage.getItem(SAVENAME_CAMPAIGN) ?? '').saveVersion).toEqual(
      CURRENT_SAVE_VERSION,
    );

    playerService.reset();
    campaignService.reset();
    const loaded = load(factory());
    expect(loaded.player.name).toEqual('Rita');
    expect(loaded.player.money).toEqual(12);
    expect(loaded.player.level).toEqual(2);
    expect(loaded.player.team.name).toEqual('Rounders');
    expect(loaded.player.team.robots.map((b) => [b.type.typeName, b.currentHealth])).toEqual([
      ['medic', 2],
    ]);
    expect(loaded.campaign.currentScenario).toEqual('b');
    expect(loaded.campaign.scenarios).toEqual(['a', 'b', 'c']);
  });

  it('rejects a newer save version', () => {
    const player = JSON.parse(fixture[SAVENAME_PLAYER]);
    localStorage.setItem(
      SAVENAME_PLAYER,
      JSON.stringify({ ...player, saveVersion: CURRENT_SAVE_VERSION + 1 }),
    );
    localStorage.setItem(SAVENAME_CAMPAIGN, fixture[SAVENAME_CAMPAIGN]);
    expect(() => load(factory())).toThrow(/Unsupported save version/);
  });

  it('rejects corrupt JSON and missing data', () => {
    localStorage.setItem(SAVENAME_PLAYER, '{not json');
    localStorage.setItem(SAVENAME_CAMPAIGN, fixture[SAVENAME_CAMPAIGN]);
    expect(() => load(factory())).toThrow(/invalid JSON/);
    localStorage.removeItem(SAVENAME_PLAYER);
    expect(() => load(factory())).toThrow(/missing/);
  });
});
