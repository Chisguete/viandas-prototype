'use server';

import { getClientSession } from '@/lib/session';
import { submitClientOrder } from '@/services/orderService';
import { orderSubmissionSchema } from '@/schemas';
import { revalidatePath } from 'next/cache';

export async function submitOrderAction(payload: {
  week_id: string;
  items: {
    day_id: string;
    meal_id: string;
    comments: string;
    quantity: number;
  }[];
}) {
  const session = await getClientSession();
  if (!session) {
    return {
      success: false,
      error: 'Tu sesión ha expirado. Por favor, volvé a ingresar con tu código.',
    };
  }

  // Validación con Zod
  const validation = orderSubmissionSchema.safeParse(payload);
  if (!validation.success) {
    console.error('Error de validación al enviar pedido:', validation.error.format());
    return {
      success: false,
      error: 'Ocurrió un error al procesar tu selección. Por favor, revisá los platos elegidos e intentá nuevamente.',
    };
  }

  const result = await submitClientOrder(session.clientId, payload.week_id, payload.items);

  if (!result.success) {
    if (result.error?.includes('cerrada') || result.error?.includes('habilitado')) {
      return { success: false, error: result.error };
    }
    console.error('Error interno al guardar pedido:', result.error);
    return {
      success: false,
      error: 'Ocurrió un error al guardar tu pedido. Por favor, intentá nuevamente.',
    };
  }

  revalidatePath('/pedido');
  revalidatePath('/admin');

  return result;
}
