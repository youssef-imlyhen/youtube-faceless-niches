import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

test('public/channels.json parses cleanly and contains curated faceless channels', () => {
  const filePath = path.join(PUBLIC_DIR, 'channels.json');
  assert.ok(fs.existsSync(filePath), 'public/channels.json must exist');

  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  assert.ok(Array.isArray(parsed), 'channels.json must be a JSON array');
  assert.ok(parsed.length >= 1000, `expected >= 1000 channels, got ${parsed.length}`);

  let withUrl = 0;
  let withEnrichment = 0;
  for (const entry of parsed) {
    assert.equal(typeof entry, 'object');
    assert.ok(entry !== null);
    if (typeof entry.channelUrl === 'string' && entry.channelUrl.startsWith('http')) {
      withUrl += 1;
    }
    if (entry.aiEnrichment && typeof entry.aiEnrichment === 'object') {
      withEnrichment += 1;
    }
  }
  assert.ok(withUrl >= 1000, `expected >= 1000 channels with valid URLs, got ${withUrl}`);
  assert.ok(withEnrichment >= 500, `expected >= 500 AI-enriched channels, got ${withEnrichment}`);
});

test('CSV export parts exist with valid header in part 1 and non-empty continuation in part 2', () => {
  const part1 = path.join(PUBLIC_DIR, 'channels_part1.csv');
  const part2 = path.join(PUBLIC_DIR, 'channels_part2.csv');
  assert.ok(fs.existsSync(part1), 'public/channels_part1.csv must exist');
  assert.ok(fs.existsSync(part2), 'public/channels_part2.csv must exist');

  const lines1 = fs.readFileSync(part1, 'utf8').trim().split(/\r?\n/);
  const lines2 = fs.readFileSync(part2, 'utf8').trim().split(/\r?\n/);
  assert.ok(lines1.length > 100, 'channels_part1.csv should contain > 100 rows');
  assert.ok(lines2.length > 100, 'channels_part2.csv should contain > 100 rows');
  assert.ok(
    lines1[0].startsWith('channelUrl,channelId,name,handle,'),
    `unexpected CSV header: ${lines1[0]}`
  );
});
