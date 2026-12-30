/**
 * Client-side Auth Module (Stage 1: localStorage)
 * - Uses Web Crypto SHA-256 with a random per-user salt (never stores plaintext passwords).
 * - Ready to swap later for real backend /auth/signup & /auth/login API routes.
 */
export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  upiId: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  upiId: string;
  loggedInAt: string;
}

const USERS_KEY = 'meridian_auth_users_v1';
const SESSION_KEY = 'meridian_session_v1';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function makeSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function loadRegisteredUsers(): RegisteredUser[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as RegisteredUser[]) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users: RegisteredUser[]): void {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

function saveSession(session: AuthSession): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function signUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthSession> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (name.length < 2) throw new Error('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');

  const users = loadRegisteredUsers();
  if (users.some((u) => u.email === email)) {
    throw new Error('An account with this email already exists. Please log in.');
  }

  const salt = makeSalt();
  const passwordHash = await hashPassword(password, salt);
  const handleBase = email.split('@')[0].replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user';
  const upiId = `${handleBase}${Math.floor(100 + Math.random() * 900)}@lords`;

  const newUser: RegisteredUser = {
    id: makeId('usr'),
    name,
    email,
    upiId,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveRegisteredUsers(users);

  const session: AuthSession = {
    userId: newUser.id,
    email: newUser.email,
    name: newUser.name,
    upiId: newUser.upiId,
    loggedInAt: new Date().toISOString(),
  };
  saveSession(session);
  return session;
}

export async function logIn(input: { email: string; password: string }): Promise<AuthSession> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) throw new Error('Enter both email and password.');

  const users = loadRegisteredUsers();
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error('No account found for this email. Please sign up first.');

  const attemptedHash = await hashPassword(password, user.salt);
  if (attemptedHash !== user.passwordHash) {
    throw new Error('Incorrect password.');
  }

  const session: AuthSession = {
    userId: user.id,
    email: user.email,
    name: user.name,
    upiId: user.upiId,
    loggedInAt: new Date().toISOString(),
  };
  saveSession(session);
  return session;
}

export function logOut(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_KEY);
}
