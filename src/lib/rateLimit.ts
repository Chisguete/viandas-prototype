interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Limpiar periódicamente entradas viejas para evitar memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap.entries()) {
      if (entry.resetAt <= now) {
        rateLimitMap.delete(key);
      }
    }
  }, 60 * 1000);
}

/**
 * Limitador de intentos por identificador (ej: IP o prefijo de código)
 * @param key Identificador único
 * @param maxAttempts Máximo de intentos permitidos en la ventana
 * @param windowMs Duración de la ventana en milisegundos (por defecto 5 min)
 */
export function checkRateLimit(
  key: string,
  maxAttempts = 5,
  windowMs = 5 * 60 * 1000
): { success: boolean; remaining: number; resetInSeconds: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: maxAttempts - 1, resetInSeconds: Math.ceil(windowMs / 1000) };
  }

  if (entry.count >= maxAttempts) {
    const resetInSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { success: false, remaining: 0, resetInSeconds };
  }

  entry.count += 1;
  const resetInSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  return { success: true, remaining: maxAttempts - entry.count, resetInSeconds };
}

export function resetRateLimit(key: string) {
  rateLimitMap.delete(key);
}

