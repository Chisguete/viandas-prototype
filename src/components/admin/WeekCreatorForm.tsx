'use client';

import React, { useState, useTransition } from 'react';
import { createWeekAction } from '@/app/actions/adminActions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Plus,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Save,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';

interface MealDraft {
  name: string;
  description: string;
  category: 'main' | 'optional';
}

interface DayDraft {
  day_name: string;
  date: string;
  meals: MealDraft[];
}

export function WeekCreatorForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Inicializar fechas próximas
  const getNextMondayAndFriday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 domingo, 1 lunes...
    const diffToMonday = (1 + 7 - dayOfWeek) % 7 || 7;
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + diffToMonday);
    const nextFriday = new Date(nextMonday);
    nextFriday.setDate(nextMonday.getDate() + 4);

    return {
      start: nextMonday.toISOString().split('T')[0],
      end: nextFriday.toISOString().split('T')[0],
    };
  };

  const initDates = getNextMondayAndFriday();
  const [startDate, setStartDate] = useState(initDates.start);
  const [endDate, setEndDate] = useState(initDates.end);

  // Estructura por defecto: 5 días, 4 principales + 3 opcionales por día
  const createDefaultDays = (start: string): DayDraft[] => {
    const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const baseDate = new Date(start || new Date());

    return dayNames.map((name, i) => {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];

      return {
        day_name: name,
        date: dateStr,
        meals: [
          { name: '', description: '', category: 'main' },
          { name: '', description: '', category: 'main' },
          { name: '', description: '', category: 'main' },
          { name: '', description: '', category: 'main' },
          { name: '', description: '', category: 'optional' },
          { name: '', description: '', category: 'optional' },
          { name: '', description: '', category: 'optional' },
        ],
      };
    });
  };

  const [days, setDays] = useState<DayDraft[]>(() => createDefaultDays(initDates.start));
  const [expandedDay, setExpandedDay] = useState<number>(0);

  // Cargar plantilla clásica con platos reales del negocio
  const handleLoadClassicTemplate = () => {
    const templateMeals: Record<number, { mains: { n: string; d: string }[]; optionals: { n: string; d: string }[] }> = {
      0: {
        mains: [
          { n: 'Ensalada de Mar', d: 'Lechuga, arroz común, merluza rebozada en avena, cherry, huevo y queso' },
          { n: 'Bombas de Papa rellenas con Queso', d: 'Acompañadas de ensalada fresca de lechuga y tomate' },
          { n: 'Ensalada Light', d: 'Crutones integrales, merluza en lascas, lechuga, rúcula, cherry y queso magro' },
          { n: 'Bombas de Brócoli y Pollo', d: 'Rebozadas en avena con guarnición de ensalada mixta' },
        ],
        optionals: [
          { n: 'Ensalada César Especial', d: 'Hojas verdes seleccionadas, pollo dorado y queso en hebras' },
          { n: 'Pollo a la Plancha con Huevos Duros', d: 'Pechuga grillada y ensalada a elección' },
          { n: 'Filet de Merluza al Horno con Verduras', d: 'Pescado fresco con colchón de vegetales asados' },
        ],
      },
      1: {
        mains: [
          { n: 'Torrejas de Arroz con Ensalada de Tomate', d: 'Torrejitas doradas crocantes con ensalada' },
          { n: 'Tarta Caprese', d: 'Tomate, mozzarella, albahaca fresca, huevo y olivas negras' },
          { n: 'Croquetas de Zanahoria y Acelga', d: 'Horneadas, acompañadas con ensalada fresca' },
          { n: 'Soufflé Tricolor', d: 'Capas suaves de zanahoria, acelga y zapallo' },
        ],
        optionals: [
          { n: 'Milanesa de Carne al Horno con Ensalada', d: 'Carne tierna horneada sin fritura' },
          { n: 'Medallón de Carne con Puré de Zapallo', d: 'Opción liviana y nutritiva' },
          { n: 'Tarta de Jamón y Queso Casera', d: 'Masa suave con generoso relleno' },
        ],
      },
      2: {
        mains: [
          { n: 'Tarta de Empanada Criolla', d: 'Con azúcar negra gratinada y ensalada fresca' },
          { n: 'Zapallitos Rellenos de Arroz y Carne', d: 'Gratinados con queso suave' },
          { n: 'Canelones Integrales de Pollo y Espinaca', d: 'Con salsa de tomate natural y queso' },
          { n: 'Zapallitos Rellenos de Carne y Acelga', d: 'Con cebolla y huevo, sin arroz' },
        ],
        optionals: [
          { n: 'Empanadas Árabes al Horno (3 un.)', d: 'Carne picada al limón con masa crocante' },
          { n: 'Omelette con Ensalada', d: 'Clásico de jamón y queso o verduras' },
          { n: 'Fajitas de Pollo con Vegetales', d: 'Tiras de pollo salteadas con morrón y cebolla' },
        ],
      },
      3: {
        mains: [
          { n: 'Merluza a la Crema de Puerros', d: 'Acompañada de papas noisette doradas' },
          { n: 'Merluza a la Mediterránea', d: 'Con cherrys, aceitunas, ajo y albahaca, con arroz integral' },
          { n: 'Tallarines Integrales al Wok', d: 'Con brócoli, zanahoria, zucchini y pollo' },
          { n: 'Costeletas con Ensalada Mixta', d: 'Costeletas tiernas a la plancha' },
        ],
        optionals: [
          { n: 'Sorrentinos Caseros con Salsa a Elección', d: 'Caprese o jamón y queso' },
          { n: 'Medallón de Carne con Verduras al Vapor', d: 'Menú ligero bajo en calorías' },
          { n: 'Milanesa de Soja con Arroz Cremoso', d: 'Opción vegetariana' },
        ],
      },
      4: {
        mains: [
          { n: 'Barroluco de Carne con Fritas', d: 'Sándwich caliente con queso fundido y papas fritas' },
          { n: 'Matambre de Cerdo a la Pizza', d: 'Con salsa, queso y puré de papas' },
          { n: 'Hamburguesa de Lentejas a la Napo', d: 'Con ensalada de repollo morado, zanahoria y manzana' },
          { n: 'Matambre de Cerdo al Limón con Calabaza Asada', d: 'Cocido al horno bien tierno' },
        ],
        optionals: [
          { n: 'Tarta de Zapallitos con Huevo y Queso', d: 'Porción individual con masa casera' },
          { n: 'Bife de Carne a la Plancha con Guarnición', d: 'Acompañado de papas al horno o ensalada' },
          { n: 'Empanadas de Jamón y Queso / Criollas', d: 'Porción de 3 empanadas al horno' },
        ],
      },
    };

    setDays((prevDays) =>
      prevDays.map((day, dIdx) => {
        const t = templateMeals[dIdx];
        if (!t) return day;

        const newMeals: MealDraft[] = [
          ...t.mains.map((m) => ({ name: m.n, description: m.d, category: 'main' as const })),
          ...t.optionals.map((o) => ({ name: o.n, description: o.d, category: 'optional' as const })),
        ];

        return {
          ...day,
          meals: newMeals,
        };
      })
    );
  };

  const handleMealChange = (
    dayIndex: number,
    mealIndex: number,
    field: 'name' | 'description' | 'category',
    value: string
  ) => {
    setDays((prev) => {
      const copy = [...prev];
      copy[dayIndex].meals[mealIndex] = {
        ...copy[dayIndex].meals[mealIndex],
        [field]: value,
      };
      return copy;
    });
  };

  const handleAddMeal = (dayIndex: number, category: 'main' | 'optional') => {
    setDays((prev) => {
      const copy = [...prev];
      copy[dayIndex].meals.push({ name: '', description: '', category });
      return copy;
    });
  };

  const handleRemoveMeal = (dayIndex: number, mealIndex: number) => {
    setDays((prev) => {
      const copy = [...prev];
      copy[dayIndex].meals.splice(mealIndex, 1);
      return copy;
    });
  };

  const handleSubmit = () => {
    setError(null);
    if (!startDate || !endDate) {
      setError('Debés ingresar las fechas de inicio y fin de la semana.');
      return;
    }

    // Filtrar platos que tengan al menos nombre
    const cleanedDays = days.map((day, dIdx) => ({
      date: day.date,
      day_name: day.day_name,
      display_order: dIdx,
      meals: day.meals
        .filter((m) => m.name.trim().length > 0)
        .map((m, mIdx) => ({
          name: m.name.trim(),
          description: m.description.trim(),
          category: m.category,
          display_order: mIdx,
          active: true,
        })),
    }));

    const hasEmptyDay = cleanedDays.some((d) => d.meals.length === 0);
    if (hasEmptyDay) {
      setError('Todos los días deben tener al menos un plato cargado.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await createWeekAction({
          start_date: startDate,
          end_date: endDate,
          days: cleanedDays,
        });

        if (res.success) {
          router.push('/admin/menus');
        }
      } catch (err: any) {
        setError(err.message || 'Error al guardar la semana.');
      }
    });
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      {/* Botón volver */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/menus"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a listado de menús</span>
        </Link>

        {/* Botón de carga rápida de plantilla */}
        <button
          type="button"
          onClick={handleLoadClassicTemplate}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 text-xs font-bold transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
          <span>Cargar Plantilla con Platos Reales</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-warm-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Crear Nuevo Menú Semanal</h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Configurá las fechas y los platos para cada día. Por defecto podés cargar 4 opciones principales y 3 opcionales por día.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 text-red-700 text-xs font-medium rounded-xl border border-red-200">
            {error}
          </div>
        )}

        {/* Fechas de la semana */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Fecha de Inicio (Lunes)
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-3 rounded-xl border-2 border-warm-200 text-sm focus:outline-none focus:border-brand-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Fecha de Fin (Viernes)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full p-3 rounded-xl border-2 border-warm-200 text-sm focus:outline-none focus:border-brand-500 font-medium"
            />
          </div>
        </div>

        {/* Días y Platos Accordion */}
        <div className="space-y-4 pt-4 border-t border-warm-100">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider">
            Platos por Día de la Semana
          </h3>

          <div className="space-y-3">
            {days.map((day, dIdx) => {
              const isExpanded = expandedDay === dIdx;
              const mainCount = day.meals.filter((m) => m.category === 'main' && m.name.trim()).length;
              const optCount = day.meals.filter((m) => m.category === 'optional' && m.name.trim()).length;

              return (
                <div
                  key={dIdx}
                  className="rounded-2xl border border-warm-200 overflow-hidden bg-white shadow-2xs"
                >
                  {/* Encabezado del día */}
                  <div
                    onClick={() => setExpandedDay(isExpanded ? -1 : dIdx)}
                    className="p-4 bg-warm-50/80 hover:bg-warm-100/60 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-stone-900 text-base">{day.day_name}</span>
                      <span className="text-xs text-stone-400">({day.date})</span>
                      <div className="flex items-center gap-1.5 ml-2">
                        <Badge variant="neutral" size="sm">
                          {mainCount} principales
                        </Badge>
                        <Badge variant="warning" size="sm">
                          {optCount} opcionales
                        </Badge>
                      </div>
                    </div>

                    <div className="text-stone-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>

                  {/* Formulario de platos del día */}
                  {isExpanded && (
                    <div className="p-4 sm:p-5 space-y-4">
                      {/* Principales */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                            Opciones Principales
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleAddMeal(dIdx, 'main')}
                            className="text-xs font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar Principal</span>
                          </button>
                        </div>

                        {day.meals
                          .map((m, originalIdx) => ({ ...m, originalIdx }))
                          .filter((m) => m.category === 'main')
                          .map((meal, pos) => (
                            <div
                              key={meal.originalIdx}
                              className="p-3 bg-warm-50/50 rounded-xl border border-warm-200/80 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-stone-500">
                                  Opción #{pos + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMeal(dIdx, meal.originalIdx)}
                                  className="text-stone-400 hover:text-red-600 p-1"
                                  title="Eliminar plato"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <input
                                type="text"
                                placeholder="Nombre del plato (ej: Bombas de Papa rellenas)"
                                value={meal.name}
                                onChange={(e) =>
                                  handleMealChange(dIdx, meal.originalIdx, 'name', e.target.value)
                                }
                                className="w-full p-2.5 bg-white rounded-lg border border-warm-200 text-sm font-semibold text-stone-900 outline-none focus:border-brand-500"
                              />

                              <input
                                type="text"
                                placeholder="Descripción o guarnición (opcional)"
                                value={meal.description}
                                onChange={(e) =>
                                  handleMealChange(dIdx, meal.originalIdx, 'description', e.target.value)
                                }
                                className="w-full p-2 bg-white rounded-lg border border-warm-200 text-xs text-stone-600 outline-none focus:border-brand-500"
                              />
                            </div>
                          ))}
                      </div>

                      {/* Opcionales */}
                      <div className="space-y-2.5 pt-3 border-t border-warm-100">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>Opciones Especiales / Opcionales</span>
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleAddMeal(dIdx, 'optional')}
                            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar Opcional</span>
                          </button>
                        </div>

                        {day.meals
                          .map((m, originalIdx) => ({ ...m, originalIdx }))
                          .filter((m) => m.category === 'optional')
                          .map((meal, pos) => (
                            <div
                              key={meal.originalIdx}
                              className="p-3 bg-amber-50/40 rounded-xl border border-amber-200/80 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-amber-800">
                                  Especial #{pos + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMeal(dIdx, meal.originalIdx)}
                                  className="text-stone-400 hover:text-red-600 p-1"
                                  title="Eliminar plato"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <input
                                type="text"
                                placeholder="Nombre de la opción especial (ej: Ensalada César)"
                                value={meal.name}
                                onChange={(e) =>
                                  handleMealChange(dIdx, meal.originalIdx, 'name', e.target.value)
                                }
                                className="w-full p-2.5 bg-white rounded-lg border border-amber-200 text-sm font-semibold text-stone-900 outline-none focus:border-amber-500"
                              />

                              <input
                                type="text"
                                placeholder="Descripción (opcional)"
                                value={meal.description}
                                onChange={(e) =>
                                  handleMealChange(dIdx, meal.originalIdx, 'description', e.target.value)
                                }
                                className="w-full p-2 bg-white rounded-lg border border-amber-200 text-xs text-stone-600 outline-none focus:border-amber-500"
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Botón de Guardar */}
        <div className="pt-6 border-t border-warm-100 flex justify-end gap-3">
          <Link href="/admin/menus">
            <Button variant="outline" size="md">
              Cancelar
            </Button>
          </Link>

          <Button
            size="lg"
            variant="primary"
            isLoading={isPending}
            onClick={handleSubmit}
            className="font-bold shadow-md"
          >
            <Save className="w-5 h-5" />
            <span>Guardar Semana como Borrador</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

