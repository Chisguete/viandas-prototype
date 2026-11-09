import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WeekStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

/**
 * Devuelve únicamente el día y el mes (ej: "9 de noviembre")
 * para no repetir el nombre del día en subtítulos.
 */
export function formatDayAndMonth(dateStr: string): string {
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const day = parseInt(parts[2], 10);
    const month = parseInt(parts[1], 10) - 1;
    return `${day} de ${MONTH_NAMES[month] || ''}`;
  } catch {
    return dateStr;
  }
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

/**
 * Formato claro y legible en español:
 * Ej: "del 9 al 13 de Noviembre" (o "del 30 de Octubre al 3 de Noviembre")
 * evitando la repetición confusa de barras y años (09/11/2026 al 13/11/2026).
 */
export function formatWeekRange(startDateStr: string, endDateStr: string): string {
  try {
    const startParts = startDateStr.split('-').map(Number);
    const endParts = endDateStr.split('-').map(Number);

    const startDay = startParts[2];
    const startMonth = startParts[1] - 1;
    const endDay = endParts[2];
    const endMonth = endParts[1] - 1;

    // Si están dentro del mismo mes
    if (startMonth === endMonth) {
      const monthCapitalized =
        MONTH_NAMES[startMonth].charAt(0).toUpperCase() + MONTH_NAMES[startMonth].slice(1);
      return `del ${startDay} al ${endDay} de ${monthCapitalized}`;
    }

    // Si cruzan de mes
    const m1 = MONTH_NAMES[startMonth].charAt(0).toUpperCase() + MONTH_NAMES[startMonth].slice(1);
    const m2 = MONTH_NAMES[endMonth].charAt(0).toUpperCase() + MONTH_NAMES[endMonth].slice(1);
    return `del ${startDay} de ${m1} al ${endDay} de ${m2}`;
  } catch {
    return `del ${startDateStr} al ${endDateStr}`;
  }
}

export function formatFriendlyWeek(startDateStr: string, endDateStr: string): string {
  return `Semana ${formatWeekRange(startDateStr, endDateStr)}`;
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
