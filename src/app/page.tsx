'use client';

import React, { useActionState, useState } from 'react';
import { submitLoginCode } from './actions/authActions';
import { Button } from '@/components/ui/Button';
import { UtensilsCrossed, ArrowRight, ShieldCheck, HelpCircle, KeyRound, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(submitLoginCode, null);
  const [codeValue, setCodeValue] = useState('');
  const [showDemoHints, setShowDemoHints] = useState(false);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      {/* Contenedor central */}
      <main className="w-full max-w-md mx-auto">
        <div className="bg-white rounded-3xl border border-warm-200/90 shadow-xl shadow-stone-200/40 p-6 sm:p-8 text-center transition-all">
          
          {/* Logo & Emblema */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white shadow-md shadow-brand-500/20 mb-5">
            <UtensilsCrossed className="w-10 h-10" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Viandas Semanales
          </h1>
          <p className="mt-2 text-stone-600 text-sm sm:text-base leading-relaxed">
            Escribí tu código de acceso para ver el menú y seleccionar tus comidas de la semana.
          </p>

          {/* Formulario */}
          <form action={formAction} className="mt-7 space-y-4">
            <div className="text-left">
              <label htmlFor="code-input" className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-2">
                Tu Código Personal
              </label>
              <div className="relative">
                <input
                  id="code-input"
                  name="code"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck="false"
                  value={codeValue}
                  onChange={(e) => setCodeValue(e.target.value)}
                  placeholder="Ej: RAMIRO123"
                  required
                  disabled={isPending}
                  className="w-full text-center sm:text-left font-mono tracking-wider text-xl uppercase font-bold py-4 px-4 rounded-2xl border-2 border-warm-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 outline-none transition-all duration-150 disabled:bg-stone-50"
                />
                <KeyRound className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400 pointer-events-none" />
              </div>
            </div>

            {/* Mensaje de Error */}
            {state?.error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium text-left flex items-start gap-2.5 animate-in fade-in">
                <span className="text-red-500 font-bold shrink-0">⚠️</span>
                <span>{state.error}</span>
              </div>
            )}

            {/* Botón Grande de Ingreso */}
            <Button
              type="submit"
              size="lg"
              variant="primary"
              isLoading={isPending}
              className="w-full text-base sm:text-lg font-bold py-4 rounded-2xl shadow-md hover:shadow-lg transition-all"
            >
              <span>Continuar al Menú</span>
              <ArrowRight className="w-5 h-5" />
            </Button>
          </form>

          {/* Separador sutil */}
          <div className="mt-8 pt-6 border-t border-warm-100 flex flex-col items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Acceso directo sin registro ni contraseñas</span>
            </div>

            {/* Desplegable de Ayuda / Códigos de prueba para demostración y evaluación */}
            <button
              type="button"
              onClick={() => setShowDemoHints(!showDemoHints)}
              className="text-xs text-brand-700 hover:text-brand-800 font-medium inline-flex items-center gap-1 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showDemoHints ? 'Ocultar códigos de prueba' : '¿Códigos de prueba?'}</span>
            </button>

            {showDemoHints && (
              <div className="w-full text-left bg-warm-50 rounded-xl p-3.5 border border-warm-200 text-xs text-stone-600 space-y-2 mt-1">
                <p className="font-semibold text-stone-800 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  Códigos listos para probar:
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCodeValue('RAMIRO123')}
                    className="p-1.5 bg-white rounded border border-warm-200 hover:border-brand-500 text-left"
                  >
                    <span className="font-bold text-stone-800">RAMIRO123</span>
                    <br />
                    <span className="text-stone-400">Cliente (Valentín)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeValue('admin123')}
                    className="p-1.5 bg-white rounded border border-warm-200 hover:border-brand-500 text-left"
                  >
                    <span className="font-bold text-brand-700">admin123</span>
                    <br />
                    <span className="text-stone-400">Panel Administrador</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeValue('LIDIA')}
                    className="p-1.5 bg-white rounded border border-warm-200 hover:border-brand-500 text-left"
                  >
                    <span className="font-bold text-stone-800">LIDIA</span>
                    <br />
                    <span className="text-stone-400">Cliente (Sin sal)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeValue('VALERIA')}
                    className="p-1.5 bg-white rounded border border-warm-200 hover:border-brand-500 text-left"
                  >
                    <span className="font-bold text-stone-800">VALERIA</span>
                    <br />
                    <span className="text-stone-400">Cliente (Nutricional)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer simple y limpio */}
        <p className="mt-6 text-center text-xs text-stone-400">
          ¿No tenés código o tenés dudas? Contactá a administración por WhatsApp.
        </p>
      </main>
    </div>
  );
}

