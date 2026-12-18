import { describe, expect, it } from 'vitest';
import { campaignSchema, scenarioSchema } from './schemas';

const modules = import.meta.glob<unknown>('/public/res/*.json', { eager: true, import: 'default' });
const byName = new Map(
  Object.entries(modules).map(([path, data]) => [path.split('/').pop() as string, data]),
);
const scenarioFiles = [...byName.keys()].filter((name) => name !== 'campaign.json');

describe('res json files', () => {
  it('campaign.json validates and references existing scenarios', () => {
    const campaign = campaignSchema.parse(byName.get('campaign.json'));
    campaign.scenarios.forEach((name) => expect(byName.has(`${name}.json`)).toBe(true));
  });

  it.each(scenarioFiles)('%s validates as a scenario', (file) => {
    expect(scenarioSchema.safeParse(byName.get(file)).error).toBeUndefined();
  });
});
