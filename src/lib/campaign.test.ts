import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as campaignService from './campaign';
import type { Scenario } from './types';

const create = () => campaignService.createCampaign({ scenarios: ['first', 'second', 'third'] });

describe('campaign', () => {
  beforeEach(() => campaignService.reset());

  it('creates a campaign with first scenario as current', () => {
    const campaign = create();
    expect(campaign.scenarios).toEqual(['first', 'second', 'third']);
    expect(campaign.currentScenario).toEqual('first');
    expect(campaignService.getCampaign()).toBe(campaign);
  });

  it('advances to the next scenario', () => {
    const campaign = create();
    campaign.advanceCampaign();
    expect(campaign.currentScenario).toEqual('second');
    campaign.advanceCampaign();
    expect(campaign.currentScenario).toEqual('third');
  });

  it('throws when advancing past the last scenario', () => {
    const campaign = create();
    campaign.advanceCampaign();
    campaign.advanceCampaign();
    expect(() => campaign.advanceCampaign()).toThrow('Campaign over');
    expect(campaign.currentScenario).toEqual('third');
  });

  it('is completed only on the last scenario', () => {
    const campaign = create();
    expect(campaign.isCompleted()).toBe(false);
    campaign.advanceCampaign();
    expect(campaign.isCompleted()).toBe(false);
    campaign.advanceCampaign();
    expect(campaign.isCompleted()).toBe(true);
  });

  it('sets loaded scenario', () => {
    const campaign = create();
    const scenario: Scenario = { type: 'chess', reward: 1, aiOnBlack: true };
    campaignService.setLoadedScenario(scenario);
    expect(campaign.loadedScenario).toBe(scenario);
  });

  it('resets the campaign', () => {
    create();
    campaignService.reset();
    expect(campaignService.getCampaign()).toBeUndefined();
  });

  it('loads a saved campaign and marks it as loaded', () => {
    const campaign = campaignService.loadCampaign({
      scenarios: ['a', 'b', 'c'],
      currentScenario: 'b',
    });
    expect(campaignService.getCampaign()).toBe(campaign);
    expect(campaign.loaded).toBe(true);
    campaign.advanceCampaign();
    expect(campaign.currentScenario).toEqual('c');
    expect(campaign.isCompleted()).toBe(true);
  });

  it('does not mark a new campaign as loaded', () => {
    expect(create().loaded).toBeUndefined();
  });

  it('fetches and validates the campaign json', async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ scenarios: ['x', 'y'] }),
    }));
    const result = await campaignService.fetchCampaign('/base/', fetchFn);
    expect(fetchFn).toHaveBeenCalledWith('/base/res/campaign.json');
    expect(result.scenarios).toEqual(['x', 'y']);
  });

  it('fetches a scenario json by name', async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ type: 'pairs', reward: 1, maxClicks: 2, pairs: 3 }),
    }));
    const result = await campaignService.fetchScenario('pairs', '/', fetchFn);
    expect(fetchFn).toHaveBeenCalledWith('/res/pairs.json');
    expect(result.type).toBe('pairs');
  });

  it('rejects invalid data and failed responses', async () => {
    const bad = async () => ({ ok: true, status: 200, json: async () => ({ scenarios: 3 }) });
    await expect(campaignService.fetchCampaign('/', bad)).rejects.toThrow();
    const missing = async () => ({ ok: false, status: 404, json: async () => ({}) });
    await expect(campaignService.fetchScenario('nope', '/', missing)).rejects.toThrow('404');
  });
});
