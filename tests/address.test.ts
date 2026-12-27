import assert from 'node:assert/strict';
import test from 'node:test';

import { normalizeAddress } from '../src/filter.ts';

test('lowercases checksummed addresses', () => {
  assert.equal(
    normalizeAddress('0x00000000000000000000000000000000000000AA'),
    '0x00000000000000000000000000000000000000aa',
  );
});

test('rejects short addresses', () => {
  assert.throws(() => normalizeAddress('0x1234'), /20 bytes/);
});