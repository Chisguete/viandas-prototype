import crypto from 'crypto';

const SALT = process.env.ACCESS_CODE_SALT || 'viandas_app_secure_salt_2026';

/**
 * Normaliza el código de acceso ingresado por el usuario:
 * - Elimina espacios en blanco al inicio y final
 * - Convierte a minúsculas
 * - Normaliza caracteres Unicode para evitar discrepancias
 */
export function normalizeCode(rawCode: string): string {
  if (!rawCode) return '';
  return rawCode.trim().toLowerCase().normalize('NFKD');
}

/**
 * Genera un hash criptográfico determinista del código normalizado
 * para no almacenar el código en texto plano en la base de datos.
 */
export function hashAccessCode(code: string): string {
  const normalized = normalizeCode(code);
  return crypto.createHmac('sha256', SALT).update(normalized).digest('hex');
}

/**
 * Genera una pista o máscara del código (ej: RAM***) para referencia interna
 */
export function maskAccessCode(code: string): string {
  const clean = code.trim();
  if (clean.length <= 3) return clean.toUpperCase();
  const visible = clean.slice(0, 3).toUpperCase();
  return `${visible}${'*'.repeat(Math.min(clean.length - 3, 5))}`;
}

/**
 * Compara dos cadenas con prevención de Timing Attacks (ataques de tiempo)
 */
export function safeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

