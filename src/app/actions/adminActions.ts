'use server';

import { getAdminSession } from '@/lib/session';
import {
  toggleWeekOrders,
  updateWeekStatus,
  duplicateWeekMenu,
  createNewWeek,
} from '@/services/weekService';
import {
  createNewClient,
  updateClientData,
  toggleClientActive,
} from '@/services/clientService';
import { WeekStatus } from '@/types';
import { revalidatePath } from 'next/cache';

async function assertAdmin() {
  const admin = await getAdminSession();
  if (!admin) {
    throw new Error('No autorizado. Debés iniciar sesión como administrador.');
  }
  return admin;
}

export async function toggleOrdersAction(weekId: string, open: boolean) {
  await assertAdmin();
  const week = await toggleWeekOrders(weekId, open);
  revalidatePath('/admin');
  revalidatePath('/admin/menus');
  revalidatePath('/pedido');
  return { success: true, week };
}

export async function setWeekStatusAction(weekId: string, status: WeekStatus) {
  await assertAdmin();
  const week = await updateWeekStatus(weekId, status);
  revalidatePath('/admin');
  revalidatePath('/admin/menus');
  revalidatePath('/pedido');
  return { success: true, week };
}

export async function duplicateWeekAction(
  sourceWeekId: string,
  newStartDate: string,
  newEndDate: string
) {
  await assertAdmin();
  const newWeek = await duplicateWeekMenu(sourceWeekId, newStartDate, newEndDate);
  revalidatePath('/admin');
  revalidatePath('/admin/menus');
  return { success: true, newWeek };
}

export async function createWeekAction(data: any) {
  await assertAdmin();
  const newWeek = await createNewWeek(data);
  revalidatePath('/admin');
  revalidatePath('/admin/menus');
  return { success: true, newWeek };
}

export async function createClientAction(data: {
  name: string;
  access_code: string;
  general_preferences?: string;
  internal_notes?: string;
  active?: boolean;
}) {
  await assertAdmin();
  const client = await createNewClient(data);
  revalidatePath('/admin');
  revalidatePath('/admin/clientes');
  return { success: true, client };
}

export async function updateClientAction(
  id: string,
  data: {
    name: string;
    access_code?: string;
    general_preferences?: string;
    internal_notes?: string;
    active?: boolean;
  }
) {
  await assertAdmin();
  const client = await updateClientData(id, data);
  revalidatePath('/admin');
  revalidatePath('/admin/clientes');
  return { success: true, client };
}

export async function toggleClientActiveAction(id: string) {
  await assertAdmin();
  const client = await toggleClientActive(id);
  revalidatePath('/admin');
  revalidatePath('/admin/clientes');
  return { success: true, client };
}

