import crypto from 'crypto';
import { cookies } from 'next/headers';
import { ClientSession, AdminSession, AuthSession } from '@/types';

const SESSION_SECRET = process.env.SESSION_SECRET || 'viandas_super_secret_session_key_987654321';
export const CLIENT_COOKIE_NAME = 'viandas_client_session';
export const ADMIN_COOKIE_NAME = 'viandas_admin_session';

const CLIENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días
const ADMIN_MAX_AGE_SECONDS = 60 * 60 * 12;     // 12 horas

function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf-8');
}

function signToken(payload: object): string {
  const json = JSON.stringify(payload);
  const encodedPayload = base64UrlEncode(json);
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${encodedPayload}.${signature}`;
}

function verifyToken<T>(token: string): T | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encodedPayload, signature] = parts;

    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encodedPayload)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const json = base64UrlDecode(encodedPayload);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

// Client Session Helpers
export async function setClientSession(client: { id: string; name: string; generalPreferences?: string }) {
  const session: ClientSession = {
    type: 'client',
    clientId: client.id,
    clientName: client.name,
    generalPreferences: client.generalPreferences || '',
    createdAt: Date.now(),
  };

  const token = signToken(session);
  const cookieStore = await cookies();
  cookieStore.set(CLIENT_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: CLIENT_MAX_AGE_SECONDS,
    path: '/',
  });
}

export async function getClientSession(): Promise<ClientSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CLIENT_COOKIE_NAME)?.value;
    if (!token) return null;

    const session = verifyToken<ClientSession>(token);
    if (!session || session.type !== 'client') return null;

    // Expiración 7 días
    if (Date.now() - session.createdAt > CLIENT_MAX_AGE_SECONDS * 1000) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function clearClientSession() {
  const cookieStore = await cookies();
  cookieStore.delete(CLIENT_COOKIE_NAME);
}

// Admin Session Helpers
export async function setAdminSession(username: string) {
  const session: AdminSession = {
    type: 'admin',
    adminUsername: username,
    createdAt: Date.now(),
  };

  const token = signToken(session);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ADMIN_MAX_AGE_SECONDS,
    path: '/',
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const session = verifyToken<AdminSession>(token);
    if (!session || session.type !== 'admin') return null;

    // Expiración 12 horas
    if (Date.now() - session.createdAt > ADMIN_MAX_AGE_SECONDS * 1000) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

