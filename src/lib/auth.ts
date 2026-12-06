// src/lib/auth.ts
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import type { AuthUser } from '@/types';

const SESSION_COOKIE = 'mm_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

function getSecretKey(): Uint8Array {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error('NEXTAUTH_SECRET no está definida en .env.local');
  }
  return new TextEncoder().encode(secret);
}

// ---------- Passwords ----------

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ---------- JWT ----------

export async function signSession(payload: AuthUser): Promise<string> {
  // Sanitizar: Mongoose devuelve MongooseArrays y ObjectIds que
  // structuredClone (usado por jose internamente) no puede serializar.
  const safePayload = {
    userId: String(payload.userId),
    role: String(payload.role),
    municipality: String(payload.municipality),
    managedMunicipalities: Array.from(payload.managedMunicipalities ?? []).map(
      (m) => String(m)
    ),
    workshopId: payload.workshopId ? String(payload.workshopId) : null,
  };

  return new SignJWT(safePayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifySession(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ['HS256'],
    });
    return {
      userId: String(payload.userId),
      role: payload.role as AuthUser['role'],
      municipality: String(payload.municipality),
      managedMunicipalities: Array.isArray(payload.managedMunicipalities)
        ? (payload.managedMunicipalities as string[])
        : [],
      workshopId: payload.workshopId ? String(payload.workshopId) : null,
    };
  } catch {
    return null;
  }
}

// ---------- Cookies (server-side) ----------

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionFromCookies(): Promise<AuthUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;