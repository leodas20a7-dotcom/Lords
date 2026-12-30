import type { BankState } from './types';

export interface UserStorageAdapter {
  load(userId: string): Promise<BankState | null>;
  save(userId: string, state: BankState): Promise<void>;
  clear(userId: string): Promise<void>;
  exportJSON(userId: string): Promise<string>;
}

const PREFIX = 'meridian_bank_user_';

function keyFor(userId: string): string {
  return `${PREFIX}${userId}_v1`;
}

/**
 * Per-user localStorage adapter (zero shared dummy data).
 * When connecting PostgreSQL later, swap these methods for API calls.
 */
export const localStorageAdapter: UserStorageAdapter = {
  async load(userId) {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(keyFor(userId));
      return raw ? (JSON.parse(raw) as BankState) : null;
    } catch (err) {
      console.error('[localStorageAdapter] Failed to read user DB:', err);
      return null;
    }
  },

  async save(userId, state) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(keyFor(userId), JSON.stringify(state));
  },

  async clear(userId) {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(keyFor(userId));
  },

  async exportJSON(userId) {
    const state = await this.load(userId);
    return JSON.stringify(state, null, 2);
  },
};
