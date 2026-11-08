'use server';

import { loginWithCode, logoutUser } from '@/services/authService';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

export async function submitLoginCode(prevState: any, formData: FormData) {
  const code = formData.get('code') as string;
  if (!code || !code.trim()) {
    return { error: 'Por favor, ingresá tu código para continuar.' };
  }

  // Obtener IP del cliente para el limitador de intentos
  const headerList = await headers();
  const forwardedFor = headerList.get('x-forwarded-for');
  const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : 'local';

  const result = await loginWithCode(code, clientIp);

  if (!result.success) {
    return { error: result.error || 'Código incorrecto. Revisá cómo lo escribiste.' };
  }

  if (result.role === 'admin') {
    redirect('/admin');
  } else {
    redirect('/pedido');
  }
}

export async function handleLogout() {
  await logoutUser();
  redirect('/');
}

