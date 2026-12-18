import { describe, expect, it } from 'vitest';
import { createPlayerTeam, createTeam, getPlayerTeam } from './team';
import { fakeRobot } from './testdoubles';

describe('team', () => {
  it('sets team on initial robots and added robots', () => {
    const a = fakeRobot();
    const team = createTeam('t', [a], true);
    expect(a.setTeam).toHaveBeenCalledWith(team);
    const b = fakeRobot();
    team.addBot(b);
    expect(b.setTeam).toHaveBeenCalledWith(team);
    expect(team.containsBot(b)).toBe(true);
    expect(team.isEnemy).toBe(true);
  });

  it('counts remaining and destroyed bots', () => {
    const alive = fakeRobot();
    const dead = fakeRobot();
    dead.destroyed = true;
    const team = createTeam('t', [alive, dead]);
    expect(team.botsRemaining()).toBe(1);
    expect(team.destroyedBots()).toEqual([dead]);
  });

  it('counts bots per type using injected type names', () => {
    const hunter = fakeRobot({ typeName: 'hunter' });
    const box = fakeRobot({ typeName: 'box' });
    box.destroyed = true;
    const team = createTeam('t', [hunter, box], false, ['hunter', 'box']);
    expect(team.botsByTypeAlive).toEqual([
      { typeName: 'hunter', bots: [hunter] },
      { typeName: 'box', bots: [] },
    ]);
    team.removeBot(hunter);
    team.updateBotCount();
    expect(team.botsByTypeAlive[0].bots).toEqual([]);
  });

  it('removes bots by type name', () => {
    const team = createTeam('t', [
      fakeRobot({ typeName: 'a' }),
      fakeRobot({ typeName: 'b' }),
      fakeRobot({ typeName: 'a' }),
    ]);
    team.removeBotsByTypeName('a');
    expect(team.robots.map((r) => r.type.typeName)).toEqual(['b']);
  });

  it('keeps the player team', () => {
    const team = createPlayerTeam('p', []);
    expect(getPlayerTeam()).toBe(team);
  });
});
