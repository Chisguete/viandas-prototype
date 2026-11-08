import React from 'react';
import { getClientSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { getActiveWeekForClient } from '@/services/weekService';
import { getClientOrder } from '@/services/orderService';
import { ClientOrderWizard } from '@/components/client/ClientOrderWizard';
import { CalendarX2 } from 'lucide-react';

export default async function ClientOrderPage() {
  const session = await getClientSession();
  if (!session) {
    redirect('/');
  }

  const activeWeek = await getActiveWeekForClient();

  if (!activeWeek) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-4">
        <div className="w-20 h-20 bg-warm-100 text-stone-400 rounded-3xl mx-auto flex items-center justify-center mb-6">
          <CalendarX2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-stone-800">Menú en preparación</h2>
        <p className="mt-3 text-stone-600 leading-relaxed">
          Todavía no hay un menú semanal publicado. Nuestro equipo de cocina está planificando las viandas de la próxima semana.
        </p>
        <p className="mt-4 text-xs text-stone-400">
          En cuanto el menú esté disponible te avisaremos por WhatsApp. ¡Muchas gracias por tu paciencia!
        </p>
      </div>
    );
  }

  const existingOrder = await getClientOrder(session.clientId, activeWeek.id);

  return (
    <ClientOrderWizard
      client={{
        id: session.clientId,
        name: session.clientName,
        generalPreferences: session.generalPreferences,
      }}
      week={activeWeek}
      initialOrder={existingOrder}
    />
  );
}

