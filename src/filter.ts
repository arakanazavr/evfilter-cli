import { normalizeTopic, parseTopics } from './topics.ts';

export type BlockWindow = {
  fromBlock: number;
  toBlock: number;
};

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  address?: string;
  topics?: string[];
};

export type BuildOptions = {
  chunk?: number;
  address?: string;
};

export function parseBlockWindow(spec: string): BlockWindow {
  const match = /^([0-9]+)(?:-([0-9]+))?$/.exec(spec.trim());
  if (!match) {
    throw new Error(`block window must look like 18000000-18001000: ${spec}`);
  }
  const fromBlock = Number(match[1]);
  const toBlock = match[2] === undefined ? fromBlock : Number(match[2]);
  if (!Number.isSafeInteger(fromBlock) || !Number.isSafeInteger(toBlock)) {
    throw new Error(`block numbers must be safe integers: ${spec}`);
  }
  if (fromBlock < 0 || toBlock < fromBlock) {
    throw new Error(`invalid block range: ${spec}`);
  }
  return { fromBlock, toBlock };
}

export function toQuantity(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`invalid quantity: ${value}`);
  }
  return `0x${value.toString(16)}`;
}

export function normalizeAddress(raw: string): string {
  const value = raw.trim().toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(value)) {
    throw new Error(`address must be 20 bytes of hex: ${raw}`);
  }
  return value;
}

export function splitWindow(window: BlockWindow, chunkSize: number): BlockWindow[] {
  if (!Number.isSafeInteger(chunkSize) || chunkSize < 0) {
    throw new Error(`chunk must be a non-negative integer: ${chunkSize}`);
  }
  if (chunkSize === 0) {
    return [{ ...window }];
  }
  const chunks: BlockWindow[] = [];
  for (let start = window.fromBlock; start <= window.toBlock; start += chunkSize) {
    const end = Math.min(start + chunkSize - 1, window.toBlock);
    chunks.push({ fromBlock: start, toBlock: end });
  }
  return chunks;
}

export function buildFilter(window: BlockWindow, topics: string[], address?: string): LogFilter {
  const filter: LogFilter = {
    fromBlock: toQuantity(window.fromBlock),
    toBlock: toQuantity(window.toBlock),
  };
  if (address) {
    filter.address = normalizeAddress(address);
  }
  if (topics.length > 0) {
    filter.topics = topics.map(normalizeTopic);
  }
  return filter;
}

export function buildFilters(spec: string, topicValues: string[], options: BuildOptions = {}): LogFilter[] {
  const window = parseBlockWindow(spec);
  const topics = parseTopics(topicValues);
  const chunk = options.chunk ?? 1000;
  return splitWindow(window, chunk).map((part) => buildFilter(part, topics, options.address));
}