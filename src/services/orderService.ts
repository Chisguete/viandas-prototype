import {
  dbGetClientOrderForWeek,
  dbSaveClientOrder,
  dbGetWeekSummaryStats,
  dbGetDayMealTally,
  dbGetWeekWithDetails,
} from '@/lib/dataStore';
import { OrderWithItems, WeekSummaryStats, DayMealTally } from '@/types';

export async function getClientOrder(clientId: string, weekId: string): Promise<OrderWithItems | null> {
  return dbGetClientOrderForWeek(clientId, weekId);
}

export async function submitClientOrder(
  clientId: string,
  weekId: string,
  items: {
    day_id: string;
    meal_id: string;
    comments: string;
    quantity: number;
  }[]
): Promise<{ success: boolean; order?: OrderWithItems; error?: string }> {
  try {
    const week = await dbGetWeekWithDetails(weekId);
    if (!week) {
      return { success: false, error: 'La semana seleccionada no existe.' };
    }

    if (week.status !== 'orders_open') {
      return {
        success: false,
        error: 'El período de recepción de pedidos no está habilitado actualmente.',
      };
    }

    if (!items || items.length === 0) {
      return { success: false, error: 'Debés seleccionar al menos un plato.' };
    }

    const order = await dbSaveClientOrder(clientId, weekId, items);
    return { success: true, order };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al guardar el pedido.' };
  }
}

export async function getWeekDashboardStats(weekId: string): Promise<WeekSummaryStats> {
  return dbGetWeekSummaryStats(weekId);
}

export async function getKitchenDayMealTally(weekId: string): Promise<DayMealTally[]> {
  return dbGetDayMealTally(weekId);
}

