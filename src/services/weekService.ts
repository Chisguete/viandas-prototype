import {
  dbGetActiveWeek,
  dbGetAllWeeks,
  dbGetWeekWithDetails,
  dbCreateWeek,
  dbUpdateWeekStatus,
  dbDuplicateWeek,
} from '@/lib/dataStore';
import { Week, WeekStatus, WeekWithDetails } from '@/types';

export async function getActiveWeekForClient(): Promise<WeekWithDetails | null> {
  return dbGetActiveWeek();
}

export async function getAllWeeks(): Promise<Week[]> {
  return dbGetAllWeeks();
}

export async function getWeekDetails(weekId: string): Promise<WeekWithDetails | null> {
  return dbGetWeekWithDetails(weekId);
}

export async function createNewWeek(data: {
  start_date: string;
  end_date: string;
  days: {
    date: string;
    day_name: string;
    display_order: number;
    meals: {
      name: string;
      description: string;
      category: 'main' | 'optional';
      display_order: number;
      active: boolean;
    }[];
  }[];
}): Promise<WeekWithDetails> {
  return dbCreateWeek(data);
}

export async function toggleWeekOrders(weekId: string, open: boolean): Promise<Week> {
  const newStatus: WeekStatus = open ? 'orders_open' : 'orders_closed';
  return dbUpdateWeekStatus(weekId, newStatus);
}

export async function updateWeekStatus(weekId: string, status: WeekStatus): Promise<Week> {
  return dbUpdateWeekStatus(weekId, status);
}

export async function duplicateWeekMenu(
  sourceWeekId: string,
  newStartDate: string,
  newEndDate: string
): Promise<WeekWithDetails> {
  return dbDuplicateWeek(sourceWeekId, newStartDate, newEndDate);
}

