'use client';

import React, { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { duplicateWeekAction } from '@/app/actions/adminActions';
import { Copy, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DuplicateWeekButtonProps {
  weekId: string;
  sourceEndDate: string;
}

export function DuplicateWeekButton({ weekId, sourceEndDate }: DuplicateWeekButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Calcular fechas de la semana siguiente por defecto (Lunes a Viernes)
  const defaultDates = () => {
    try {
      const end = new Date(sourceEndDate);
      // Avanzar al próximo lunes (3 días después del viernes)
      const nextMonday = new Date(end);
      nextMonday.setDate(end.getDate() + 3);
      const nextFriday = new Date(nextMonday);
      nextFriday.setDate(nextMonday.getDate() + 4);

      return {
        start: nextMonday.toISOString().split('T')[0],
        end: nextFriday.toISOString().split('T')[0],
      };
    } catch {
      return { start: '', end: '' };
    }
  };

  const dates = defaultDates();
  const [startDate, setStartDate] = useState(dates.start);
  const [endDate, setEndDate] = useState(dates.end);
  const [error, setError] = useState<string | null>(null);

  const handleDuplicate = () => {
    if (!startDate || !endDate) {
      setError('Por favor completá ambas fechas.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await duplicateWeekAction(weekId, startDate, endDate);
        if (res.success) {
          setIsOpen(false);
          router.refresh();
        }
      } catch (err: any) {
        setError(err.message || 'Error al duplicar el menú.');
      }
    });
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="font-semibold"
      >
        <Copy className="w-4 h-4" />
        <span>Duplicar Menú</span>
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Duplicar Menú a Nueva Semana"
        description="Se clonarán todos los días y platos principales y opcionales para una nueva fecha."
      >
        <div className="space-y-4 text-left">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Fecha Inicio (Lunes)
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-warm-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Fecha Fin (Viernes)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-warm-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-200/60 text-xs text-brand-900 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
            <span>
              La nueva semana se creará en estado <strong>Borrador</strong> para que puedas ajustar cualquier plato antes de publicarla.
            </span>
          </div>

          <div className="pt-3 border-t border-warm-100 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsOpen(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button size="sm" onClick={handleDuplicate} isLoading={isPending} className="font-bold">
              Confirmar Duplicación
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

