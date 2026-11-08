import React from 'react';
import { dbGetAllWeeks } from '@/lib/dataStore';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { formatWeekRange, getStatusBadge } from '@/lib/utils';
import { Calendar, Plus, Copy, ArrowRight, Clock, ChefHat } from 'lucide-react';
import { DuplicateWeekButton } from '@/components/admin/DuplicateWeekButton';

export default async function AdminMenusPage() {
  const weeks = await dbGetAllWeeks();

  return (
    <div className="space-y-6 text-left">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Gestión de Menús Semanales
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Creá nuevas semanas, duplicá menús anteriores y administrá el estado de publicación.
          </p>
        </div>

        <Link href="/admin/menus/nuevo">
          <Button size="md" className="font-bold shrink-0">
            <Plus className="w-4 h-4" />
            <span>Crear Nueva Semana</span>
          </Button>
        </Link>
      </div>

      {/* Listado de Semanas */}
      <div className="bg-white rounded-3xl border border-warm-200 divide-y divide-warm-100 overflow-hidden shadow-xs">
        {weeks.length === 0 ? (
          <div className="p-12 text-center text-stone-500">
            <p className="text-base font-medium">No hay menús cargados en el sistema.</p>
          </div>
        ) : (
          weeks.map((week) => {
            const badge = getStatusBadge(week.status);

            return (
              <div
                key={week.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold border ${badge.bgClass} ${badge.textClass} ${badge.borderClass}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${badge.dotClass}`} />
                      {badge.label}
                    </span>
                    <span className="text-xs text-stone-400">
                      Creado el {new Date(week.created_at).toLocaleDateString('es-AR')}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-brand-600" />
                    <span>Semana del {formatWeekRange(week.start_date, week.end_date)}</span>
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Botón para Duplicar Menú a la próxima semana */}
                  <DuplicateWeekButton weekId={week.id} sourceEndDate={week.end_date} />

                  <Link href={`/admin`}>
                    <Button variant="outline" size="sm" className="font-semibold">
                      <span>Ver Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

