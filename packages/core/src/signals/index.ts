import type { RegistryEntry, Signal, Snapshot } from '../types.js';
import { careerLifeImbalance } from './career-life-imbalance.js';
import { connectorBlocked } from './connector-blocked.js';
import { domainNeglected } from './domain-neglected.js';
import { reviewDue } from './review-due.js';

export * from './career-life-imbalance.js';
export * from './connector-blocked.js';
export * from './domain-neglected.js';
export * from './helpers.js';
export * from './review-due.js';

export function computeSignals(entries: RegistryEntry[], snapshots: Snapshot[], now: string): Signal[] {
  return [
    ...connectorBlocked(entries, snapshots),
    ...reviewDue(entries, snapshots, now),
    ...domainNeglected(entries, snapshots, now),
    ...careerLifeImbalance(entries, snapshots, now),
  ];
}
