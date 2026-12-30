import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { UserAccount } from '../src/types.js';
import { get, run, type Row } from './db.js';

const SESSION_DAYS = 7;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${scryptSync(password, salt, 32).toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  return timingSafeEqual(scryptSync(password, Buffer.from(salt, 'hex'), 32), expected);
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function createSession(accountId: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  await run('DELETE FROM sessions WHERE expires_at < ?', Date.now());
  await run(
    'INSERT INTO sessions (token_hash, account_id, expires_at) VALUES (?, ?, ?)',
    hashToken(token),
    accountId,
    Date.now() + SESSION_DAYS * 86_400_000
  );
  return token;
}

export async function deleteSession(token: string): Promise<void> {
  await run('DELETE FROM sessions WHERE token_hash = ?', hashToken(token));
}

/** Bỏ mật khẩu đã băm trước khi gửi tài khoản ra ngoài server. */
export function publicAccount(account: Row): UserAccount {
  const { passwordHash: _hidden, ...rest } = account;
  return rest as UserAccount;
}

export async function accountFromToken(token: string): Promise<UserAccount | null> {
  if (!token) return null;
  const account = await get(
    `SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.account_id
     WHERE s.token_hash = ? AND s.expires_at > ? AND a.status = 'Active'`,
    hashToken(token),
    Date.now()
  );
  return account ? publicAccount(account) : null;
}
