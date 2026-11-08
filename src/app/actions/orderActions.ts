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
    return { success: false, error: 'Sesión expirada. Por favor ingresá nuevamente con tu código.' };
  }

  // Validación con Zod
  const validation = orderSubmissionSchema.safeParse(payload);
  if (!validation.success) {
    const errorMsg = validation.error.errors.map((e) => e.message).join(', ');
    return { success: false, error: errorMsg };
  }

  const result = await submitClientOrder(session.clientId, payload.week_id, payload.items);

  if (result.success) {
    revalidatePath('/pedido');
    revalidatePath('/admin');
  }

  return result;
}

