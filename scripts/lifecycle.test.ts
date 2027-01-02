import { describe, expect, it } from 'bun:test';
import { checkStep, NESTED_LIMIT } from '../tools/lifecycle';

/** The nested step's rows, each with the same `users`. */
const parentsWith = (users: unknown) => Array.from({ length: NESTED_LIMIT }, () => ({ id: 1, name: 'Company', users }));

describe('lifecycle', () => {
  it('accepts children in an array or in a collection', () => {
    // Given an array, a collection with a `length`, as MikroORM's, and one with its array in `get`, as Joist's
    const loaded = [[{ id: 1 }], { length: 1, get: () => undefined }, { get: [{ id: 1 }] }];
    // When each is checked, then none is refused
    for (const users of loaded) {
      expect(() => checkStep('ORM', 'nested', parentsWith(users))).not.toThrow();
    }
  });

  it('refuses a collection that was loaded without children', () => {
    // Given the same three shapes, empty
    const empty = [[], { length: 0, get: () => undefined }, { get: [] }];
    // When each is checked, then all are refused
    for (const users of empty) {
      expect(() => checkStep('ORM', 'nested', parentsWith(users))).toThrow('left a company without its users');
    }
  });
});
