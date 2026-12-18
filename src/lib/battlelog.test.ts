import { beforeEach, describe, expect, it } from 'vitest';
import { add, getLog } from './battlelog.svelte';

describe('battlelog', () => {
  beforeEach(() => getLog().reset());

  it('prepends messages with a trailing newline', () => {
    add('first');
    add('second');
    expect(getLog().log).toEqual(['second\n', 'first\n']);
  });

  it('resets the log', () => {
    add('x');
    getLog().reset();
    expect(getLog().log).toEqual([]);
  });
});
