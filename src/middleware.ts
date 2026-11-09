import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_COOKIE_NAME = 'viandas_admin_session';
const CLIENT_COOKIE_NAME = 'viandas_client_session';
const SESSION_SECRET = process.env.SESSION_SECRET || 'viandas_super_secret_session_key_987654321';

// Función para verificar HMAC en Edge Runtime
async function verifyHmacEdge(encodedPayload: string, signature: string): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(SESSION_SECRET);
    const key = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    // Decodificar signature de base64url a buffer
    let base64 = signature.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binary = atob(base64);
    const sigBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      sigBytes[i] = binary.charCodeAt(i);
    }

    const payloadData = encoder.encode(encodedPayload);
    return await crypto.subtle.verify('HMAC', key, sigBytes, payloadData);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Proteger rutas administrativas (/admin y subrutas)
  if (pathname.startsWith('/admin')) {
    const adminToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

    if (!adminToken) {
      // Bloqueo inmediato: redirigir a inicio
      return NextResponse.redirect(new URL('/', request.url));
    }

    const parts = adminToken.split('.');
    if (parts.length !== 2) {
      const response = NextResponse.redirect(new URL('/', request.url));
      response.cookies.delete(ADMIN_COOKIE_NAME);
      return response;
    }

    const [encodedPayload, signature] = parts;
    const isValid = await verifyHmacEdge(encodedPayload, signature);

    if (!isValid) {
      // Token adulterado o inválido: borrar cookie y expulsar
      const response = NextResponse.redirect(new URL('/', request.url));
      response.cookies.delete(ADMIN_COOKIE_NAME);
      return response;
    }

    try {
      let base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) base64 += '=';
      const json = atob(base64);
      const session = JSON.parse(json);

      if (session.type !== 'admin') {
        return NextResponse.redirect(new URL('/', request.url));
      }
    } catch {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // 2. Proteger rutas de pedidos de clientes (/pedido)
  if (pathname.startsWith('/pedido')) {
    const clientToken = request.cookies.get(CLIENT_COOKIE_NAME)?.value;

    if (!clientToken) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    const parts = clientToken.split('.');
    if (parts.length !== 2) {
      const response = NextResponse.redirect(new URL('/', request.url));
      response.cookies.delete(CLIENT_COOKIE_NAME);
      return response;
    }

    const [encodedPayload, signature] = parts;
    const isValid = await verifyHmacEdge(encodedPayload, signature);

    if (!isValid) {
      const response = NextResponse.redirect(new URL('/', request.url));
      response.cookies.delete(CLIENT_COOKIE_NAME);
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/pedido/:path*'],
};

