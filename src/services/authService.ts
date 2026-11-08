import {
  dbFindClientByCodeHash,
  dbFindClientById,
} from '@/lib/dataStore';
import { hashAccessCode, normalizeCode } from '@/lib/security';
import { checkRateLimit, resetRateLimit } from '@/lib/rateLimit';
import {
  setClientSession,
  setAdminSession,
  getClientSession,
  getAdminSession,
  clearClientSession,
  clearAdminSession,
} from '@/lib/session';
import { AuthSession } from '@/types';

const ADMIN_ACCESS_CODE = process.env.ADMIN_ACCESS_CODE || 'admin123';

export async function loginWithCode(rawCode: string, clientIp = 'global'): Promise<{
  success: boolean;
  role?: 'client' | 'admin';
  error?: string;
  clientName?: string;
}> {
  const normalized = normalizeCode(rawCode);
  if (!normalized) {
    return { success: false, error: 'Por favor, ingresá un código válido.' };
  }

  // Protección contra fuerza bruta: máximo 5 intentos fallidos en 5 minutos
  const rateCheck = checkRateLimit(`login_${clientIp}`, 5, 5 * 60 * 1000);
  if (!rateCheck.success) {
    return {
      success: false,
      error: `Demasiados intentos incorrectos. Por favor, aguardá ${rateCheck.resetInSeconds} segundos antes de volver a intentar.`,
    };
  }

  // 1. Verificar si es el Código Administrativo
  if (normalized === normalizeCode(ADMIN_ACCESS_CODE)) {
    resetRateLimit(`login_${clientIp}`);
    await setAdminSession('Administrador');
    return { success: true, role: 'admin' };
  }

  // 2. Verificar si corresponde a un Cliente
  const codeHash = hashAccessCode(normalized);
  const client = await dbFindClientByCodeHash(codeHash);

  if (!client) {
    return {
      success: false,
      error: 'Código no encontrado o inactivo. Verificá cómo está escrito e intentá nuevamente.',
    };
  }

  // Acceso exitoso
  resetRateLimit(`login_${clientIp}`);
  await setClientSession({
    id: client.id,
    name: client.name,
    generalPreferences: client.general_preferences,
  });

  return {
    success: true,
    role: 'client',
    clientName: client.name,
  };
}

export async function getCurrentAuth(): Promise<AuthSession | null> {
  const admin = await getAdminSession();
  if (admin) return admin;

  const client = await getClientSession();
  if (client) return client;

  return null;
}

export async function logoutUser() {
  await clearClientSession();
  await clearAdminSession();
}

