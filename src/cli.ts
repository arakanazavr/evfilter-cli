import { pathToFileURL } from 'node:url';

import { buildFilters } from './filter.ts';

type CliOptions = {
  window: string;
  topics: string[];
  address?: string;
  chunk: number;
  pretty: boolean;
};

const USAGE = 'usage: evfilter <from-to> [--topic 0x...] [--address 0x...] [--chunk N] [--compact]';

export function parseArgs(argv: string[]): CliOptions {
  let window = '';
  const topics: string[] = [];
  let address: string | undefined;
  let chunk = 1000;
  let pretty = true;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      throw new Error(USAGE);
    }
    if (arg === '--topic') {
      const value = argv[++i];
      if (!value) throw new Error('--topic needs a value');
      topics.push(value);
      continue;
    }
    if (arg === '--address') {
      const value = argv[++i];
      if (!value) throw new Error('--address needs a value');
      address = value;
      continue;
    }
    if (arg === '--chunk') {
      const value = argv[++i];
      if (!value) throw new Error('--chunk needs a value');
      chunk = Number(value);
      if (!Number.isSafeInteger(chunk) || chunk < 0) throw new Error('--chunk must be >= 0');
      continue;
    }
    if (arg === '--compact') {
      pretty = false;
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`unknown flag: ${arg}`);
    }
    if (window) {
      throw new Error(`unexpected argument: ${arg}`);
    }
    window = arg;
  }

  if (!window) {
    throw new Error(USAGE);
  }
  return { window, topics, address, chunk, pretty };
}

export function main(argv: string[]): number {
  try {
    const options = parseArgs(argv);
    const filters = buildFilters(options.window, options.topics, {
      chunk: options.chunk,
      address: options.address,
    });
    process.stdout.write(`${JSON.stringify(filters, null, options.pretty ? 2 : 0)}\n`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}