import React from 'react';
import { getClientSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { handleLogout } from '@/app/actions/authActions';
import { UtensilsCrossed, LogOut, User } from 'lucide-react';

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await getClientSession();
  if (!session) {
    redirect('/');
  }

  return (
    <div className="min-h-full flex flex-col bg-[#FAF8F5]">
      {/* Barra Superior */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-warm-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white flex items-center justify-center shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-stone-900 tracking-tight text-base sm:text-lg">Viandas</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-stone-500">Pedidos Semanales</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden xs:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-100 text-stone-700 text-xs sm:text-sm font-medium">
              <User className="w-3.5 h-3.5 text-stone-500" />
              <span>{session.clientName}</span>
            </div>

            <form action={handleLogout}>
              <button
                type="submit"
                title="Cerrar sesión"
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 border border-transparent hover:border-warm-200 transition-colors flex items-center gap-1 text-xs sm:text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 pb-20">
        {children}
      </main>
    </div>
  );
}

