import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WeekStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateEs(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    return new Intl.DateTimeFormat('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatShortDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
  } catch {
    return dateStr;
  }
}

export function formatWeekRange(startDate: string, endDate: string): string {
  return `${formatShortDate(startDate)} al ${formatShortDate(endDate)}`;
}

export function getStatusBadge(status: WeekStatus): {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  dotClass: string;
} {
  switch (status) {
    case 'draft':
      return {
        label: 'Borrador',
        bgClass: 'bg-stone-100',
        textClass: 'text-stone-700',
        borderClass: 'border-stone-300',
        dotClass: 'bg-stone-400',
      };
    case 'published':
      return {
        label: 'Publicado (Pedidos aún cerrados)',
        bgClass: 'bg-blue-50',
        textClass: 'text-blue-700',
        borderClass: 'border-blue-200',
        dotClass: 'bg-blue-500',
      };
    case 'orders_open':
      return {
        label: 'Pedidos Abiertos',
        bgClass: 'bg-fresh-50 text-emerald-800',
        textClass: 'text-emerald-700',
        borderClass: 'border-emerald-300',
        dotClass: 'bg-emerald-500 animate-pulse',
      };
    case 'orders_closed':
      return {
        label: 'Pedidos Cerrados',
        bgClass: 'bg-amber-50',
        textClass: 'text-amber-800',
        borderClass: 'border-amber-300',
        dotClass: 'bg-amber-500',
      };
    case 'archived':
      return {
        label: 'Archivado (Histórico)',
        bgClass: 'bg-stone-100',
        textClass: 'text-stone-600',
        borderClass: 'border-stone-200',
        dotClass: 'bg-stone-400',
      };
  }
}

