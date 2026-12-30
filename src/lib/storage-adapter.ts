import { getSupabase } from './supabase';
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

function readLocal(userId: string): BankState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as BankState) : null;
  } catch {
    return null;
  }
}

function writeLocal(userId: string, state: BankState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(keyFor(userId), JSON.stringify(state));
}

function removeLocal(userId: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(keyFor(userId));
}

/**
 * Hybrid Storage Adapter (Stage 2A: Supabase PostgreSQL + localStorage fallback).
 * - When a real Supabase Auth session is active, reads/writes public.bank_states (RLS enforced).
 * - Falls back seamlessly to localStorage if offline or not configured.
 */
export const localStorageAdapter: UserStorageAdapter = {
  async load(userId) {
    const sb = getSupabase();
    if (sb) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('bank_states')
          .select('state')
          .eq('user_id', userId)
          .maybeSingle();

        if (!error && data?.state) {
          const remote = data.state as BankState;
          writeLocal(userId, remote);
          return remote;
        }
      }
    }
    return readLocal(userId);
  },

  async save(userId, state) {
    writeLocal(userId, state);
    const sb = getSupabase();
    if (sb) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('bank_states').upsert(
          {
            user_id: userId,
            state,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
        if (error) {
          console.error('[Supabase] Failed to save bank_states:', error.message);
        }
      }
    }
  },

  async clear(userId) {
    removeLocal(userId);
    const sb = getSupabase();
    if (sb) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        await sb.from('bank_states').delete().eq('user_id', userId);
      }
    }
  },

  async exportJSON(userId) {
    const state = await this.load(userId);
    return JSON.stringify(state, null, 2);
  },
};
