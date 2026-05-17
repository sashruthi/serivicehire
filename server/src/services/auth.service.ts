import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { db } from '../db/index.js';
import { usersTable } from '../db/schema.js';
import type { AuthTokenPayload, JwtPayload, SafeUser } from '../types/index.js';
import { toSafeUser } from '../utils/user.js';
import type { LoginInput, RegisterInput } from '../validators/auth.validator.js';

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode = 400,
    public errors: string[] = [message],
  ) {
    super(message);
  }
}

function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
}

function buildAuthResponse(user: SafeUser): AuthTokenPayload {
  return {
    token: signToken({ id: user.id, role: user.role }),
    user,
  };
}

export async function register(input: RegisterInput): Promise<AuthTokenPayload> {
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, input.email.toLowerCase()));
  if (existing.length > 0) {
    throw new AuthError('Email already registered', 409, ['Email is already in use']);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const [user] = await db
    .insert(usersTable)
    .values({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role ?? 'user',
    })
    .returning();

  return buildAuthResponse(toSafeUser(user));
}

export async function login(input: LoginInput): Promise<AuthTokenPayload> {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, input.email.toLowerCase()));

  if (!user) {
    throw new AuthError('Invalid credentials', 401, ['Email or password is incorrect']);
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AuthError('Invalid credentials', 401, ['Email or password is incorrect']);
  }

  return buildAuthResponse(toSafeUser(user));
}

export async function getUserById(id: number): Promise<SafeUser | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  return user ? toSafeUser(user) : null;
}
