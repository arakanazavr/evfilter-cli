# evfilter-cli

Build `eth_getLogs` filter objects from a block window and topic prefixes.

The CLI expands short topic hex to a full 32-byte topic, splits the block range into chunks, and emits JSON ready for `eth_getLogs`. Short values are right-padded with zeros.

```sh
node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd --chunk 500
```

Output is a JSON array. Use `--address` to pin a contract. Use `--chunk 0` to keep the full range in one filter.

```sh
npm test
```
