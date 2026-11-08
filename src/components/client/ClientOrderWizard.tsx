'use client';

import React, { useState, useTransition } from 'react';
import { WeekWithDetails, OrderWithItems, Meal } from '@/types';
import { submitOrderAction } from '@/app/actions/orderActions';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatWeekRange, formatDateEs } from '@/lib/utils';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Calendar,
  ChefHat,
  MessageSquare,
  Sparkles,
  Info,
  Clock,
  Edit3,
  AlertCircle,
  ThumbsUp,
} from 'lucide-react';

interface ClientOrderWizardProps {
  client: {
    id: string;
    name: string;
    generalPreferences?: string;
  };
  week: WeekWithDetails;
  initialOrder: OrderWithItems | null;
}

interface DaySelection {
  dayId: string;
  mealId: string | null; // null si no desea vianda ese día
  comments: string;
}

export function ClientOrderWizard({ client, week, initialOrder }: ClientOrderWizardProps) {
  const days = week.days;
  const isOrdersOpen = week.status === 'orders_open';

  // Inicializar selecciones del pedido existente o vacío
  const [selections, setSelections] = useState<Record<string, DaySelection>>(() => {
    const map: Record<string, DaySelection> = {};
    days.forEach((day) => {
      const existingItem = initialOrder?.items.find((it) => it.day_id === day.id);
      map[day.id] = {
        dayId: day.id,
        mealId: existingItem ? existingItem.meal_id : null,
        comments: existingItem ? existingItem.comments || '' : '',
      };
    });
    return map;
  });

  // Estado del paso: 0 a (days.length - 1) son los días, days.length es el Resumen, days.length + 1 es Confirmado
  const [currentStep, setCurrentStep] = useState<number>(() => {
    // Si ya tiene un pedido confirmado, arrancar en el resumen para que vea lo que pidió
    if (initialOrder && initialOrder.status === 'confirmed') {
      return days.length;
    }
    return 0;
  });

  // Estado para mostrar opciones opcionales por día
  const [showOptionalForDay, setShowOptionalForDay] = useState<Record<string, boolean>>({});

  // Transición para confirmación en servidor
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [orderConfirmedAt, setOrderConfirmedAt] = useState<string | null>(
    initialOrder?.confirmed_at || null
  );

  const isSummaryStep = currentStep === days.length;
  const isConfirmedStep = currentStep === days.length + 1;
  const currentDay = !isSummaryStep && !isConfirmedStep ? days[currentStep] : null;

  // Sugerencias de modificaciones rápidas para mayor comodidad
  const quickCommentChips = [
    'Sin sal',
    'Sin queso',
    'Sin lechuga',
    'Con ensalada en vez de papas',
    'Porción abundante',
    'Porción chica',
    'Sin cebolla',
  ];

  const handleSelectMeal = (dayId: string, mealId: string | null) => {
    if (!isOrdersOpen) return;
    setSelections((prev) => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        mealId,
      },
    }));
  };

  const handleUpdateComments = (dayId: string, comments: string) => {
    if (!isOrdersOpen) return;
    setSelections((prev) => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        comments,
      },
    }));
  };

  const handleAddChip = (dayId: string, chip: string) => {
    if (!isOrdersOpen) return;
    const currentText = selections[dayId]?.comments || '';
    if (currentText.includes(chip)) return;
    const newText = currentText ? `${currentText}, ${chip}` : chip;
    handleUpdateComments(dayId, newText);
  };

  const handleSubmitOrder = () => {
    if (!isOrdersOpen || isPending) return;
    setServerError(null);

    // Filtrar días que tienen vianda seleccionada
    const orderItems = Object.values(selections)
      .filter((sel) => sel.mealId !== null)
      .map((sel) => ({
        day_id: sel.dayId,
        meal_id: sel.mealId!,
        comments: sel.comments,
        quantity: 1,
      }));

    if (orderItems.length === 0) {
      setServerError('Por favor, elegí al menos una vianda para confirmar tu pedido.');
      return;
    }

    startTransition(async () => {
      const result = await submitOrderAction({
        week_id: week.id,
        items: orderItems,
      });

      if (result.success) {
        setOrderConfirmedAt(new Date().toISOString());
        setCurrentStep(days.length + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setServerError(result.error || 'Ocurrió un error al guardar tu pedido.');
      }
    });
  };

  // =========================================================================
  // VISTA: PANTALLA DE PEDIDOS CERRADOS / NO HABILITADOS
  // =========================================================================
  if (!isOrdersOpen && !initialOrder) {
    return (
      <div className="max-w-md mx-auto text-center py-12 px-4">
        <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-sm">
          <Clock className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900">Pedidos no habilitados</h2>
        <p className="mt-3 text-stone-600 leading-relaxed">
          El período para recibir pedidos de la semana ({formatWeekRange(week.start_date, week.end_date)}){' '}
          {week.status === 'orders_closed'
            ? 'ha finalizado. Ya no es posible enviar nuevos pedidos.'
            : 'aún no está abierto. El administrador habilitará la recepción próximamente.'}
        </p>
        <div className="mt-8 p-4 bg-white rounded-2xl border border-warm-200 text-sm text-stone-500">
          💡 Te avisaremos por WhatsApp en cuanto comience la recepción de pedidos.
        </div>
      </div>
    );
  }

  // =========================================================================
  // VISTA: CONFIRMACIÓN EXITOSA
  // =========================================================================
  if (isConfirmedStep) {
    return (
      <div className="max-w-lg mx-auto py-8 text-center animate-in fade-in duration-300">
        <div className="w-24 h-24 bg-fresh-100 text-emerald-600 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-sm">
          <CheckCircle2 className="w-14 h-14" />
        </div>

        <h1 className="text-3xl font-extrabold text-stone-900">¡Pedido Confirmado!</h1>
        <p className="mt-2 text-stone-600 text-base">
          Muchas gracias, <strong className="text-stone-900">{client.name}</strong>. Ya guardamos tus viandas para la semana del {formatWeekRange(week.start_date, week.end_date)}.
        </p>

        {orderConfirmedAt && (
          <p className="mt-1 text-xs text-stone-400">
            Registrado el {new Date(orderConfirmedAt).toLocaleString('es-AR')}
          </p>
        )}

        <div className="mt-8 bg-white rounded-2xl border border-warm-200 p-6 text-left shadow-xs space-y-4">
          <h3 className="font-bold text-stone-800 text-base border-b border-warm-100 pb-3 flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-brand-600" />
            Tus viandas seleccionadas:
          </h3>

          <div className="space-y-3">
            {days.map((day) => {
              const sel = selections[day.id];
              const meal = sel?.mealId ? day.meals.find((m) => m.id === sel.mealId) : null;

              return (
                <div key={day.id} className="flex flex-col sm:flex-row sm:items-baseline justify-between py-2 border-b border-warm-50 text-sm last:border-0">
                  <span className="font-bold text-stone-800 w-28 shrink-0">{day.day_name}</span>
                  <div className="flex-1 mt-1 sm:mt-0">
                    {meal ? (
                      <div>
                        <span className="text-stone-900 font-medium">{meal.name}</span>
                        {sel.comments && (
                          <p className="text-xs text-brand-700 mt-0.5 font-medium">
                            💬 Modificación: {sel.comments}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-stone-400 italic">Sin vianda solicitada</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {client.generalPreferences && (
            <div className="mt-4 pt-3 border-t border-warm-100 bg-warm-50/70 p-3 rounded-xl text-xs text-stone-600">
              <span className="font-semibold text-stone-700">Tus preferencias habituales:</span> {client.generalPreferences}
            </div>
          )}
        </div>

        {isOrdersOpen && (
          <div className="mt-8">
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setCurrentStep(days.length); // Volver al resumen
              }}
              className="w-full text-base font-semibold"
            >
              <Edit3 className="w-5 h-5" />
              <span>Modificar mi elección</span>
            </Button>
            <p className="text-xs text-stone-400 mt-2">
              Podés cambiar tus platos en cualquier momento antes de que se cierren los pedidos.
            </p>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VISTA: RESUMEN Y CONFIRMACIÓN PREVIA
  // =========================================================================
  if (isSummaryStep) {
    const selectedCount = Object.values(selections).filter((s) => s.mealId !== null).length;

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Paso final: Revisión
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Resumen de tu pedido
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-1">
            Revisá tus viandas para cada día. Podés tocar en <strong>Cambiar</strong> para ajustar cualquier elección antes de confirmar.
          </p>
        </div>

        {serverError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Tarjetas de cada día */}
        <div className="space-y-3.5">
          {days.map((day, idx) => {
            const sel = selections[day.id];
            const meal = sel?.mealId ? day.meals.find((m) => m.id === sel.mealId) : null;

            return (
              <div
                key={day.id}
                className="bg-white rounded-2xl border border-warm-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-wider uppercase text-stone-500">
                      {day.day_name}
                    </span>
                    <span className="text-xs text-stone-400">· {formatDateEs(day.date)}</span>
                  </div>

                  {meal ? (
                    <div>
                      <h4 className="font-bold text-stone-900 text-base">{meal.name}</h4>
                      {meal.category === 'optional' && (
                        <Badge variant="warning" size="sm" className="mt-1">
                          Opción Especial
                        </Badge>
                      )}
                      {sel.comments && (
                        <div className="mt-1.5 text-xs text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 font-medium">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{sel.comments}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-stone-400 italic">No seleccionaste vianda para este día.</p>
                  )}
                </div>

                {isOrdersOpen && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentStep(idx)}
                    className="shrink-0 self-end sm:self-center"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Cambiar</span>
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Preferencias generales asociadas */}
        {client.generalPreferences && (
          <div className="bg-warm-100/70 rounded-2xl p-4 border border-warm-200/80 text-sm text-stone-700 flex items-start gap-3">
            <Info className="w-5 h-5 text-stone-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-900">Tus preferencias registradas en cocina:</span>
              <p className="text-xs text-stone-600 mt-0.5">{client.generalPreferences}</p>
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div className="pt-4 border-t border-warm-200 flex flex-col-reverse sm:flex-row gap-3">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setCurrentStep(days.length - 1)}
            disabled={isPending}
            className="flex-1"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Volver al último día</span>
          </Button>

          {isOrdersOpen && (
            <Button
              variant="primary"
              size="lg"
              onClick={handleSubmitOrder}
              isLoading={isPending}
              disabled={selectedCount === 0 || isPending}
              className="flex-1 font-bold text-lg bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500 shadow-md py-4"
            >
              <ThumbsUp className="w-5 h-5" />
              <span>CONFIRMAR MI PEDIDO</span>
            </Button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VISTA: SELECCIÓN DÍA POR DÍA (WIZARD)
  // =========================================================================
  if (!currentDay) return null;

  const currentSelection = selections[currentDay.id];
  const mainMeals = currentDay.meals.filter((m) => m.category === 'main');
  const optionalMeals = currentDay.meals.filter((m) => m.category === 'optional');
  const showOptional = Boolean(showOptionalForDay[currentDay.id]);

  const isCurrentMealOptional = optionalMeals.some((m) => m.id === currentSelection?.mealId);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Barra de progreso de días */}
      <div className="bg-white rounded-2xl border border-warm-200 p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between text-xs font-bold text-stone-500 mb-2 px-1">
          <span>Semana {formatWeekRange(week.start_date, week.end_date)}</span>
          <span className="text-brand-700">Día {currentStep + 1} de {days.length}</span>
        </div>

        {/* Tabs de días clickeables */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {days.map((day, idx) => {
            const isCompleted = selections[day.id]?.mealId !== null;
            const isCurrent = idx === currentStep;

            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setCurrentStep(idx)}
                className={`py-2 px-1 rounded-xl text-center transition-all ${
                  isCurrent
                    ? 'bg-brand-600 text-white font-bold shadow-xs'
                    : isCompleted
                    ? 'bg-fresh-100 text-emerald-800 font-medium hover:bg-fresh-200'
                    : 'bg-warm-100 text-stone-600 hover:bg-warm-200'
                }`}
              >
                <div className="text-[11px] sm:text-xs truncate">{day.day_name}</div>
                <div className="text-[10px] mt-0.5">
                  {isCompleted ? '✓ Listo' : 'Pendiente'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Encabezado del día actual */}
      <div className="text-left">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-600" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 capitalize">
            {currentDay.day_name}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-stone-500 mt-1 capitalize">
          {formatDateEs(currentDay.date)}
        </p>
      </div>

      {/* 1. PLATOS PRINCIPALES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-600">
            Opciones Principales
          </h3>
          <span className="text-xs text-stone-400">Elegí 1 opción</span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {mainMeals.map((meal) => {
            const isSelected = currentSelection?.mealId === meal.id;

            return (
              <div
                key={meal.id}
                onClick={() => handleSelectMeal(currentDay.id, meal.id)}
                className={`group text-left p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                    : 'border-warm-200 bg-white hover:border-warm-300 hover:bg-stone-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h4 className="text-base sm:text-lg font-bold text-stone-900 group-hover:text-brand-900 transition-colors">
                      {meal.name}
                    </h4>
                    {meal.description && (
                      <p className="mt-1 text-xs sm:text-sm text-stone-600 leading-relaxed">
                        {meal.description}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 mt-0.5">
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? 'border-brand-600 bg-brand-600 text-white'
                          : 'border-stone-300 bg-white'
                      }`}
                    >
                      {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-warm-100">
                  <span className="text-xs font-semibold text-stone-500">
                    {isSelected ? '✓ Seleccionado para este día' : 'Tocar para seleccionar'}
                  </span>
                  {isSelected && (
                    <Badge variant="success" size="sm">
                      Elegido
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. OPCIÓN ESPECIAL / PLATOS OPCIONALES */}
      {optionalMeals.length > 0 && (
        <div className="pt-2">
          {!showOptional && !isCurrentMealOptional ? (
            <button
              type="button"
              onClick={() =>
                setShowOptionalForDay((prev) => ({ ...prev, [currentDay.id]: true }))
              }
              className="w-full py-3.5 px-4 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/60 hover:bg-amber-100/60 text-amber-900 font-bold text-sm text-center transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Prefiero elegir una opción especial / plato alternativo</span>
            </button>
          ) : (
            <div className="bg-amber-50/40 rounded-2xl border-2 border-amber-200 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                <div className="flex items-center gap-1.5 text-amber-900 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Opciones Especiales y Alternativas</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setShowOptionalForDay((prev) => ({ ...prev, [currentDay.id]: false }))
                  }
                  className="text-xs text-stone-500 hover:text-stone-800"
                >
                  Ocultar
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {optionalMeals.map((meal) => {
                  const isSelected = currentSelection?.mealId === meal.id;

                  return (
                    <div
                      key={meal.id}
                      onClick={() => handleSelectMeal(currentDay.id, meal.id)}
                      className={`text-left p-3.5 sm:p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-amber-600 bg-white shadow-xs'
                          : 'border-warm-200 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <h5 className="font-bold text-stone-900 text-sm sm:text-base">{meal.name}</h5>
                          {meal.description && (
                            <p className="text-xs text-stone-600 mt-0.5">{meal.description}</p>
                          )}
                        </div>

                        <div className="shrink-0">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected
                                ? 'border-amber-600 bg-amber-600 text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. OPCIÓN "NO DESEO VIANDA ESTE DÍA" */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => handleSelectMeal(currentDay.id, null)}
          className={`text-xs font-medium py-1.5 px-3 rounded-lg transition-colors ${
            currentSelection?.mealId === null
              ? 'bg-stone-200 text-stone-800 font-bold'
              : 'text-stone-400 hover:text-stone-600'
          }`}
        >
          {currentSelection?.mealId === null
            ? '✓ Indicaste que no deseás vianda este día'
            : 'No deseo vianda para este día'}
        </button>
      </div>

      {/* 4. COMENTARIOS Y MODIFICACIONES */}
      {currentSelection?.mealId && (
        <div className="bg-white rounded-2xl border border-warm-200 p-4 sm:p-5 text-left space-y-3">
          <label
            htmlFor="comment-input"
            className="flex items-center gap-1.5 text-xs font-bold text-stone-700 uppercase tracking-wider"
          >
            <MessageSquare className="w-4 h-4 text-brand-600" />
            <span>¿Alguna modificación para el {currentDay.day_name}? (Opcional)</span>
          </label>

          <textarea
            id="comment-input"
            rows={2}
            value={currentSelection.comments}
            onChange={(e) => handleUpdateComments(currentDay.id, e.target.value)}
            placeholder="Ej: sin sal, con ensalada en vez de papas, porción chica..."
            className="w-full p-3 rounded-xl border-2 border-warm-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-stone-900 text-sm placeholder:text-stone-400"
          />

          {/* Chips de sugerencias rápidas */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-stone-400 mr-1">Toques rápidos:</span>
            {quickCommentChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleAddChip(currentDay.id, chip)}
                className="text-[11px] font-medium bg-warm-100 hover:bg-warm-200 text-stone-700 px-2.5 py-1 rounded-full border border-warm-200 transition-colors"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BOTONES DE NAVEGACIÓN ENTRE DÍAS */}
      <div className="pt-4 border-t border-warm-200 flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="lg"
          onClick={() => {
            if (currentStep > 0) {
              setCurrentStep(currentStep - 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          disabled={currentStep === 0}
          className="flex-1"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Anterior</span>
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            if (currentStep < days.length - 1) {
              setCurrentStep(currentStep + 1);
            } else {
              setCurrentStep(days.length); // Pasar al Resumen
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex-1 font-bold text-base"
        >
          <span>{currentStep === days.length - 1 ? 'Ver Resumen Final' : 'Siguiente Día'}</span>
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

