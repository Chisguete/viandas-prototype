import React from 'react';
import { dbGetActiveWeek, dbGetAllWeeks, dbGetWeekSummaryStats, dbGetDayMealTally } from '@/lib/dataStore';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import Link from 'next/link';
import { CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function AdminDashboardPage() {
  const activeWeek = await dbGetActiveWeek();
  const allWeeks = await dbGetAllWeeks();

  if (!activeWeek) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-4">
        <div className="w-20 h-20 bg-warm-100 text-stone-500 rounded-3xl mx-auto flex items-center justify-center mb-6">
          <CalendarPlus className="w-10 h-10 text-brand-600" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900">No hay semanas creadas</h2>
        <p className="mt-2 text-stone-600 text-sm">
          Para comenzar a recibir pedidos, creá tu primera semana con los platos correspondientes.
        </p>
        <div className="mt-6">
          <Link href="/admin/menus/nuevo">
            <Button size="lg" className="font-bold">
              + Crear Primer Menú Semanal
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const [stats, tallies] = await Promise.all([
    dbGetWeekSummaryStats(activeWeek.id),
    dbGetDayMealTally(activeWeek.id),
  ]);

  return (
    <AdminDashboardClient
      initialWeek={activeWeek}
      initialStats={stats}
      initialTallies={tallies}
      allWeeks={allWeeks}
    />
  );
}

