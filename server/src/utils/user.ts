import type { SafeUser, User } from '../types/index.js';

export function toSafeUser(user: User): SafeUser {
  const { passwordHash: _, ...safe } = user;
  return safe;
}
