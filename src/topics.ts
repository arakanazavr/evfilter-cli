const HEX = /^[0-9a-fA-F]+$/;

export function normalizeTopic(raw: string): string {
  const value = raw.trim().toLowerCase();
  if (!value.startsWith('0x')) {
    throw new Error(`topic must start with 0x: ${raw}`);
  }
  const body = value.slice(2);
  if (body.length === 0 || body.length > 64 || !HEX.test(body)) {
    throw new Error(`topic must be 1..64 hex characters: ${raw}`);
  }
  return `0x${body.padEnd(64, '0')}`;
}

export function parseTopics(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    for (const part of value.split(',')) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const topic = normalizeTopic(trimmed);
      if (seen.has(topic)) continue;
      seen.add(topic);
      out.push(topic);
    }
  }
  return out;
}