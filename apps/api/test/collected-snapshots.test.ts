import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { RegistryEntry } from '@productiveme/core';
import { runSync } from '@productiveme/sources';
import { expect, it } from 'vitest';
import { loadLatestSnapshots } from '../src/snapshots.js';

it('reads snapshots written by a sync run', async () => {
  const snapshotDir = await mkdtemp(join(tmpdir(), 'productiveme-collected-'));
  try {
    const fetchedAt = '2026-10-26T04:00:00.000Z';
    const entry: RegistryEntry = { id: 'one', name: 'one', kind: 'tool', domain: 'career', locator: 'x', connector: 'test' };
    const written = await runSync([entry], new Map([
      ['test', { load: async () => ({ entryId: 'one', fetchedAt, status: 'ok', items: [{ title: 'One' }] }) }],
    ]), snapshotDir, () => new Date(fetchedAt));
    expect(await loadLatestSnapshots(snapshotDir, [entry])).toEqual(written);
  } finally {
    await rm(snapshotDir, { recursive: true, force: true });
  }
});
