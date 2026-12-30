import { describe, expect, it } from 'vitest';
import { wallCovers } from './wall-covers';

describe('the covers of the wall', () => {
  it('are thirty different drawings', () => {
    expect(new Set(wallCovers).size).toBe(30);
  });
});
