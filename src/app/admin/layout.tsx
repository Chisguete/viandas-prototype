import React from 'react';
import { getAdminSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { handleLogout } from '@/app/actions/authActions';
import Link from 'next/link';
import {
  UtensilsCrossed,
  LayoutDashboard,
  CalendarDays,
  Users,
  LogOut,
  Shield,
} from 'lucide-react';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminSession();
  if (!admin) {
    redirect('/');
  }

  return (
    <div className="min-h-full flex flex-col bg-[#FAF8F5]">
      {/* Barra de Navegación del Administrador */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-warm-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo y Badge de Admin */}
            <div className="flex items-center gap-3">
              <Link href="/admin" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-xl bg-stone-900 text-white flex items-center justify-center group-hover:bg-brand-600 transition-colors">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-stone-900 tracking-tight text-lg">Viandas</span>
                  <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full ml-1.5 border border-brand-200">
                    Admin
                  </span>
                </div>
              </Link>
            </div>

            {/* Links de Navegación */}
            <nav className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/admin"
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4 text-stone-500" />
                <span>Dashboard</span>
              </Link>

              <Link
                href="/admin/menus"
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors flex items-center gap-1.5"
              >
                <CalendarDays className="w-4 h-4 text-stone-500" />
                <span>Menús</span>
              </Link>

              <Link
                href="/admin/clientes"
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors flex items-center gap-1.5"
              >
                <Users className="w-4 h-4 text-stone-500" />
                <span>Clientes</span>
              </Link>

              {/* Botón Salir */}
              <form action={handleLogout} className="ml-2 pl-2 border-l border-warm-200">
                <button
                  type="submit"
                  title="Cerrar sesión de administrador"
                  className="p-2 sm:px-3 sm:py-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1 text-xs sm:text-sm font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">Salir</span>
                </button>
              </form>
            </nav>
          </div>
        </div>
      </header>

      {/* Contenedor Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

