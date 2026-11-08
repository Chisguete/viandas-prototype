'use client';

import React, { useState, useTransition } from 'react';
import { Week, WeekSummaryStats, DayMealTally, WeekStatus } from '@/types';
import { toggleOrdersAction, setWeekStatusAction } from '@/app/actions/adminActions';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { formatWeekRange, formatDateEs, formatShortDate, getStatusBadge } from '@/lib/utils';
import {
  Users,
  CheckCircle2,
  Clock,
  Utensils,
  Share2,
  Copy,
  Download,
  AlertTriangle,
  Send,
  MessageCircle,
  Eye,
  Check,
  Calendar,
  ChefHat,
  Search,
} from 'lucide-react';

interface AdminDashboardClientProps {
  initialWeek: Week;
  initialStats: WeekSummaryStats;
  initialTallies: DayMealTally[];
  allWeeks: Week[];
}

export function AdminDashboardClient({
  initialWeek,
  initialStats,
  initialTallies,
  allWeeks,
}: AdminDashboardClientProps) {
  const [currentWeek, setCurrentWeek] = useState<Week>(initialWeek);
  const [stats, setStats] = useState<WeekSummaryStats>(initialStats);
  const [tallies, setTallies] = useState<DayMealTally[]>(initialTallies);

  const [activeTab, setActiveTab] = useState<'responded' | 'pending' | 'kitchen'>('responded');
  const [searchTerm, setSearchTerm] = useState('');
  const [kitchenDayFilter, setKitchenDayFilter] = useState<string>('all');
  const [copiedLink, setCopiedLink] = useState(false);

  // Modal para detalle de pedido individual
  const [selectedClientOrder, setSelectedClientOrder] = useState<any | null>(null);

  // Transición para acciones del servidor
  const [isPending, startTransition] = useTransition();

  const isOrdersOpen = currentWeek.status === 'orders_open';
  const statusBadge = getStatusBadge(currentWeek.status);

  // Enlace base para compartir
  const getAppShareUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'https://viandas-app.vercel.app';
  };

  const handleCopyLink = () => {
    const url = getAppShareUrl();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const getGeneralWhatsAppLink = () => {
    const url = getAppShareUrl();
    const text = `¡Hola! Ya está disponible el menú de viandas para la semana del ${formatWeekRange(
      currentWeek.start_date,
      currentWeek.end_date
    )} 🍱\n\nPodés ingresar con tu código personal para elegir tus platos acá:\n👉 ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const getClientReminderWhatsAppLink = (clientName: string) => {
    const url = getAppShareUrl();
    const text = `¡Hola ${clientName}! 👋 Te recordamos elegir tus viandas para la próxima semana (${formatWeekRange(
      currentWeek.start_date,
      currentWeek.end_date
    )}).\n\nIngresá con tu código habitual acá:\n👉 ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const handleToggleOrders = (open: boolean) => {
    if (isPending) return;
    startTransition(async () => {
      const res = await toggleOrdersAction(currentWeek.id, open);
      if (res.success && res.week) {
        setCurrentWeek(res.week);
      }
    });
  };

  const handleStatusChange = (status: WeekStatus) => {
    if (isPending) return;
    startTransition(async () => {
      const res = await setWeekStatusAction(currentWeek.id, status);
      if (res.success && res.week) {
        setCurrentWeek(res.week);
      }
    });
  };

  // Filtrado de listas
  const filteredResponded = stats.clientsResponded.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPending = stats.clientsPending.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* 1. BARRA SUPERIOR DE CONTROL DE SEMANA & APERTURA/CIERRE */}
      <div className="bg-white rounded-3xl border border-warm-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Datos de la Semana */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                Semana en Gestión
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusBadge.bgClass} ${statusBadge.textClass} ${statusBadge.borderClass}`}
              >
                <span className={`w-2 h-2 rounded-full ${statusBadge.dotClass}`} />
                {statusBadge.label}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-brand-600 shrink-0" />
              <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">
                {formatWeekRange(currentWeek.start_date, currentWeek.end_date)}
              </h1>
            </div>

            <p className="text-xs text-stone-500">
              {isOrdersOpen
                ? '🟢 Los clientes pueden ingresar y confirmar sus elecciones libremente.'
                : '🔴 La recepción de pedidos está cerrada. Los clientes no pueden enviar ni modificar elecciones.'}
            </p>
          </div>

          {/* Acciones Rápidas del Administrador */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* BOTÓN FUNDAMENTAL: ABRIR / CERRAR PEDIDOS */}
            {isOrdersOpen ? (
              <Button
                variant="danger"
                size="md"
                isLoading={isPending}
                onClick={() => handleToggleOrders(false)}
                className="font-bold shadow-xs"
              >
                <Clock className="w-4 h-4" />
                <span>Cerrar Pedidos Ahora</span>
              </Button>
            ) : (
              <Button
                variant="success"
                size="md"
                isLoading={isPending}
                onClick={() => handleToggleOrders(true)}
                className="font-bold shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Abrir Recepción de Pedidos</span>
              </Button>
            )}

            {/* Selector de estado manual */}
            <select
              value={currentWeek.status}
              disabled={isPending}
              onChange={(e) => handleStatusChange(e.target.value as WeekStatus)}
              className="text-xs font-semibold py-2.5 px-3 bg-stone-50 hover:bg-stone-100 text-stone-700 rounded-xl border border-warm-200 outline-none cursor-pointer"
            >
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
              <option value="orders_open">Pedidos Abiertos</option>
              <option value="orders_closed">Pedidos Cerrados</option>
              <option value="archived">Archivado</option>
            </select>

            {/* BOTÓN DESCARGA EXCEL */}
            <a
              href={`/admin/exportar?weekId=${currentWeek.id}`}
              download
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Excel</span>
            </a>
          </div>
        </div>

        {/* Barra de Difusión por WhatsApp */}
        <div className="mt-5 pt-4 border-t border-warm-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-stone-600">
            <Share2 className="w-4 h-4 text-brand-600" />
            <span>Compartir enlace de pedidos con los clientes:</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={getGeneralWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Enviar por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200 font-medium transition-colors"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? '¡Enlace copiado!' : 'Copiar enlace'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TARJETAS DE MÉTRICAS / KPIS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total clientes activos */}
        <div className="bg-white rounded-2xl border border-warm-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-stone-500">Habilitados</span>
            <div className="p-2 rounded-xl bg-warm-100 text-stone-700">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              {stats.totalClients}
            </span>
            <span className="text-xs text-stone-500">clientes</span>
          </div>
          <p className="mt-1 text-[11px] text-stone-400">Total de clientes activos en sistema</p>
        </div>

        {/* Respondieron */}
        <div className="bg-white rounded-2xl border border-warm-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-stone-500">Respondieron</span>
            <div className="p-2 rounded-xl bg-fresh-100 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700">
              {stats.respondedCount}
            </span>
            <span className="text-xs font-bold text-emerald-600">
              ({stats.completionPercentage}%)
            </span>
          </div>
          {/* Mini progress bar */}
          <div className="mt-2 w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Pendientes */}
        <div className="bg-white rounded-2xl border border-warm-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-stone-500">Pendientes</span>
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-700">
              {stats.pendingCount}
            </span>
            <span className="text-xs text-stone-500">por responder</span>
          </div>
          <p className="mt-1 text-[11px] text-stone-400">Aún no completaron su selección</p>
        </div>

        {/* Viandas Confirmadas */}
        <div className="bg-white rounded-2xl border border-warm-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-stone-500">Pedidos Listos</span>
            <div className="p-2 rounded-xl bg-brand-100 text-brand-700">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-brand-700">
              {stats.confirmedCount}
            </span>
            <span className="text-xs text-stone-500">confirmados</span>
          </div>
          <p className="mt-1 text-[11px] text-stone-400">Listos para despachar a cocina</p>
        </div>
      </div>

      {/* 3. TABS Y FILTROS PRINCIPALES */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-warm-200 pb-3">
          
          {/* Navegación por Pestañas */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('responded')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'responded'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-warm-200'
              }`}
            >
              Respondieron ({stats.respondedCount})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'pending'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-warm-200'
              }`}
            >
              Faltan Responder ({stats.pendingCount})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('kitchen')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                activeTab === 'kitchen'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-warm-200'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>Planilla Cocina (Día y Plato)</span>
            </button>
          </div>

          {/* Campo de búsqueda rápida */}
          {activeTab !== 'kitchen' && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-warm-200 bg-white focus:outline-none focus:border-brand-500"
              />
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------------- */}
        {/* TAB 1: CLIENTES QUE RESPONDIEERON                                   */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === 'responded' && (
          <div className="space-y-3">
            {filteredResponded.length === 0 ? (
              <div className="bg-white rounded-2xl border border-warm-200 p-8 text-center text-stone-500">
                <p className="text-sm font-medium">
                  {searchTerm ? 'No se encontraron clientes con esa búsqueda.' : 'Todavía no hay pedidos confirmados esta semana.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredResponded.map((client) => {
                  const itemCount = client.order?.items.length || 0;

                  return (
                    <div
                      key={client.id}
                      className="bg-white rounded-2xl border border-warm-200 p-4 shadow-xs hover:border-warm-300 transition-all text-left flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-extrabold text-stone-900 text-base">{client.name}</h4>
                            {client.general_preferences && (
                              <p className="text-xs text-stone-500 mt-0.5">
                                📌 {client.general_preferences}
                              </p>
                            )}
                          </div>
                          <Badge variant="success" size="sm">
                            ✓ Confirmado
                          </Badge>
                        </div>

                        {/* Vista rápida de elecciones */}
                        <div className="mt-3 space-y-1.5 border-t border-warm-100 pt-2 text-xs">
                          {client.order?.items.map((item) => (
                            <div key={item.id} className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-stone-700 w-20 shrink-0">
                                {item.day?.day_name}:
                              </span>
                              <div className="flex-1 truncate">
                                <span className="text-stone-900">{item.meal?.name}</span>
                                {item.comments && (
                                  <span className="text-brand-700 ml-1.5 font-medium">
                                    💬 {item.comments}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-warm-100 flex items-center justify-between text-xs text-stone-400">
                        <span>{itemCount} viandas pedidas</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedClientOrder(client)}
                          className="text-brand-700 font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver Detalle</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 2: CLIENTES PENDIENTES                                         */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === 'pending' && (
          <div className="space-y-3">
            {filteredPending.length === 0 ? (
              <div className="bg-white rounded-2xl border border-warm-200 p-8 text-center text-stone-500">
                <p className="text-sm font-semibold text-emerald-700">
                  🎉 ¡Excelente! Todos los clientes habilitados ya confirmaron su pedido.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredPending.map((client) => (
                  <div
                    key={client.id}
                    className="bg-white rounded-2xl border border-warm-200 p-4 shadow-xs text-left flex items-center justify-between gap-3"
                  >
                    <div>
                      <h4 className="font-bold text-stone-900 text-sm">{client.name}</h4>
                      {client.access_code_hint && (
                        <p className="text-[11px] text-stone-400 font-mono mt-0.5">
                          Código: {client.access_code_hint}
                        </p>
                      )}
                      {client.general_preferences && (
                        <p className="text-[11px] text-stone-500 truncate max-w-[180px]">
                          {client.general_preferences}
                        </p>
                      )}
                    </div>

                    <a
                      href={getClientReminderWhatsAppLink(client.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Enviar recordatorio por WhatsApp"
                      className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 3: PLANILLA DE COCINA (POR DÍA Y PLATO)                        */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === 'kitchen' && (
          <div className="space-y-4">
            {/* Filtro por día */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setKitchenDayFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  kitchenDayFilter === 'all'
                    ? 'bg-stone-900 text-white'
                    : 'bg-white text-stone-600 border border-warm-200 hover:bg-stone-50'
                }`}
              >
                Toda la Semana
              </button>
              {tallies.map((day) => (
                <button
                  key={day.dayId}
                  type="button"
                  onClick={() => setKitchenDayFilter(day.dayId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    kitchenDayFilter === day.dayId
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-600 border border-warm-200 hover:bg-stone-50'
                  }`}
                >
                  {day.dayName}
                </button>
              ))}
            </div>

            {/* Listado de días y platos */}
            <div className="space-y-4">
              {tallies
                .filter((d) => kitchenDayFilter === 'all' || d.dayId === kitchenDayFilter)
                .map((day) => {
                  const dayTotal = day.meals.reduce((sum, m) => sum + m.totalQuantity, 0);

                  return (
                    <div
                      key={day.dayId}
                      className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs text-left"
                    >
                      {/* Cabecera del Día */}
                      <div className="bg-warm-100/70 px-5 py-3.5 border-b border-warm-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-stone-900 text-base">
                            {day.dayName.toUpperCase()}
                          </h3>
                          <span className="text-xs text-stone-500">· {formatShortDate(day.date)}</span>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-white border border-warm-200 text-xs font-bold text-stone-800">
                          Total día: {dayTotal} viandas
                        </div>
                      </div>

                      {/* Platos del Día */}
                      <div className="divide-y divide-warm-100">
                        {day.meals.map((meal) => (
                          <div key={meal.mealId} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-stone-900 text-sm sm:text-base">
                                  {meal.mealName}
                                </h4>
                                <Badge
                                  variant={meal.category === 'main' ? 'neutral' : 'warning'}
                                  size="sm"
                                >
                                  {meal.category === 'main' ? 'Principal' : 'Opcional'}
                                </Badge>
                              </div>

                              {/* Clientes y Modificaciones */}
                              {meal.clients.length > 0 ? (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {meal.clients.map((c, i) => (
                                    <div
                                      key={i}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-warm-50 border border-warm-200 text-xs text-stone-800"
                                    >
                                      <span className="font-bold">{c.clientName}</span>
                                      {c.quantity > 1 && (
                                        <span className="text-[11px] font-bold text-brand-700">
                                          (x{c.quantity})
                                        </span>
                                      )}
                                      {c.comments && (
                                        <span className="text-amber-800 font-semibold bg-amber-100/70 px-1 rounded">
                                          {c.comments}
                                        </span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-stone-400 italic mt-1">Sin pedidos para este plato.</p>
                              )}
                            </div>

                            {/* Contador de unidades */}
                            <div className="sm:text-right shrink-0">
                              <span className="text-xl sm:text-2xl font-extrabold text-stone-900">
                                {meal.totalQuantity}
                              </span>
                              <span className="text-xs text-stone-500 ml-1.5 sm:block sm:ml-0">
                                porciones
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: DETALLE DEL PEDIDO DE UN CLIENTE */}
      <Modal
        isOpen={Boolean(selectedClientOrder)}
        onClose={() => setSelectedClientOrder(null)}
        title={selectedClientOrder?.name}
        description="Detalle completo de viandas confirmadas para la semana"
      >
        {selectedClientOrder && (
          <div className="space-y-4 text-left">
            {selectedClientOrder.general_preferences && (
              <div className="p-3 bg-warm-50 rounded-xl border border-warm-200 text-xs text-stone-700">
                <span className="font-bold">Preferencias habituales:</span> {selectedClientOrder.general_preferences}
              </div>
            )}

            <div className="space-y-2.5 divide-y divide-warm-100">
              {selectedClientOrder.order?.items.map((item: any) => (
                <div key={item.id} className="pt-2.5 first:pt-0">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                    <span>{item.day?.day_name}</span>
                    <span>{item.quantity} porción</span>
                  </div>
                  <h5 className="font-bold text-stone-900 text-sm mt-0.5">{item.meal?.name}</h5>
                  {item.comments && (
                    <p className="text-xs text-brand-700 mt-0.5 font-medium">
                      💬 Observación: {item.comments}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-warm-100 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedClientOrder(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

