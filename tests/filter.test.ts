import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildFilters,
  normalizeAddress,
  parseBlockWindow,
  splitWindow,
  toQuantity,
} from '../src/filter.ts';
import { normalizeTopic, parseTopics } from '../src/topics.ts';

test('normalizes short topic prefixes', () => {
  assert.equal(normalizeTopic('0xdd'), `0xdd${'0'.repeat(62)}`);
  assert.equal(normalizeTopic('0xDD'), `0xdd${'0'.repeat(62)}`);
});

test('rejects malformed topics', () => {
  assert.throws(() => normalizeTopic('dd'), /0x/);
  assert.throws(() => normalizeTopic('0x'), /hex/);
  assert.throws(() => normalizeTopic('0xzz'), /hex/);
});

test('parses comma separated topics and drops duplicates', () => {
  const topics = parseTopics(['0xaa,0xbb', '0xaa']);
  assert.equal(topics.length, 2);
  assert.equal(topics[0], `0xaa${'0'.repeat(62)}`);
  assert.equal(topics[1], `0xbb${'0'.repeat(62)}`);
});

test('parses inclusive block windows', () => {
  assert.deepEqual(parseBlockWindow('18000000-18001000'), { fromBlock: 18000000, toBlock: 18001000 });
  assert.deepEqual(parseBlockWindow('42'), { fromBlock: 42, toBlock: 42 });
});

test('rejects inverted windows', () => {
  assert.throws(() => parseBlockWindow('10-9'), /invalid/);
  assert.throws(() => parseBlockWindow('a-b'), /block window/);
});

test('converts block numbers to hex quantities', () => {
  assert.equal(toQuantity(0), '0x0');
  assert.equal(toQuantity(18000000), '0x112a880');
});

test('splits windows into inclusive chunks', () => {
  const chunks = splitWindow({ fromBlock: 10, toBlock: 19 }, 4);
  assert.deepEqual(chunks, [
    { fromBlock: 10, toBlock: 13 },
    { fromBlock: 14, toBlock: 17 },
    { fromBlock: 18, toBlock: 19 },
  ]);
});

test('keeps a full window when chunk is zero', () => {
  assert.deepEqual(splitWindow({ fromBlock: 7, toBlock: 9 }, 0), [{ fromBlock: 7, toBlock: 9 }]);
});

test('builds chunked eth_getLogs filters', () => {
  const filters = buildFilters('100-104', ['0xdd'], { chunk: 2, address: '0x00000000000000000000000000000000000000AA' });
  assert.equal(filters.length, 3);
  assert.deepEqual(filters[0], {
    fromBlock: '0x64',
    toBlock: '0x65',
    address: '0x00000000000000000000000000000000000000aa',
    topics: [`0xdd${'0'.repeat(62)}`],
  });
  assert.equal(filters[2].fromBlock, '0x68');
  assert.equal(filters[2].toBlock, '0x68');
});

test('normalizes addresses', () => {
  assert.equal(normalizeAddress('0x00000000000000000000000000000000000000AA'), '0x00000000000000000000000000000000000000aa');
  assert.throws(() => normalizeAddress('0x1234'), /20 bytes/);
});