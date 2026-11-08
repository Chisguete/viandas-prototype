'use client';

import React, { useState, useTransition } from 'react';
import { Client } from '@/types';
import {
  createClientAction,
  updateClientAction,
  toggleClientActiveAction,
} from '@/app/actions/adminActions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import {
  Users,
  UserPlus,
  Edit2,
  KeyRound,
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  HeartPulse,
  Sparkles,
} from 'lucide-react';

interface ClientManagerProps {
  initialClients: Client[];
}

export function ClientManager({ initialClients }: ClientManagerProps) {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Modal de Crear / Editar
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formPreferences, setFormPreferences] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formActive, setFormActive] = useState(true);

  const openCreateModal = () => {
    setEditingClient(null);
    setFormName('');
    setFormCode('');
    setFormPreferences('');
    setFormNotes('');
    setFormActive(true);
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormName(client.name);
    setFormCode(''); // Vacío a menos que decida cambiarlo
    setFormPreferences(client.general_preferences || '');
    setFormNotes(client.internal_notes || '');
    setFormActive(client.active);
    setError(null);
    setIsModalOpen(true);
  };

  const handleGenerateRandomCode = () => {
    const cleanName = (formName || 'CLI')
      .split(' ')[0]
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 5);
    const randNum = Math.floor(100 + Math.random() * 900);
    setFormCode(`${cleanName}${randNum}`);
  };

  const handleToggleActive = (clientId: string) => {
    startTransition(async () => {
      try {
        const res = await toggleClientActiveAction(clientId);
        if (res.success && res.client) {
          setClients((prev) =>
            prev.map((c) => (c.id === clientId ? { ...c, active: res.client.active } : c))
          );
        }
      } catch (err: any) {
        setError(err.message || 'Error al cambiar estado.');
      }
    });
  };

  const handleSave = () => {
    setError(null);
    if (!formName.trim()) {
      setError('El nombre del cliente es obligatorio.');
      return;
    }

    if (!editingClient && !formCode.trim()) {
      setError('Debés asignar un código de acceso al nuevo cliente.');
      return;
    }

    startTransition(async () => {
      try {
        if (editingClient) {
          const res = await updateClientAction(editingClient.id, {
            name: formName.trim(),
            access_code: formCode.trim() || undefined,
            general_preferences: formPreferences.trim(),
            internal_notes: formNotes.trim(),
            active: formActive,
          });

          if (res.success && res.client) {
            setClients((prev) =>
              prev.map((c) => (c.id === editingClient.id ? res.client : c))
            );
            setIsModalOpen(false);
          }
        } else {
          const res = await createClientAction({
            name: formName.trim(),
            access_code: formCode.trim(),
            general_preferences: formPreferences.trim(),
            internal_notes: formNotes.trim(),
            active: formActive,
          });

          if (res.success && res.client) {
            setClients((prev) => [...prev, res.client]);
            setIsModalOpen(false);
          }
        }
      } catch (err: any) {
        setError(err.message || 'Error al guardar los datos del cliente.');
      }
    });
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.general_preferences && c.general_preferences.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 text-left">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Gestión de Clientes
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Administrá clientes habilitados, códigos de acceso, restricciones y notas internas.
          </p>
        </div>

        <Button onClick={openCreateModal} size="md" className="font-bold shrink-0">
          <UserPlus className="w-4 h-4" />
          <span>Agregar Cliente</span>
        </Button>
      </div>

      {/* Barra de búsqueda y conteo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre o preferencia..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-warm-200 bg-white text-sm outline-none focus:border-brand-500 shadow-2xs"
          />
        </div>

        <div className="text-xs font-semibold text-stone-500">
          Mostrando {filteredClients.length} de {clients.length} clientes registrados
        </div>
      </div>

      {/* Listado de Clientes */}
      <div className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs divide-y divide-warm-100">
        {filteredClients.length === 0 ? (
          <div className="p-12 text-center text-stone-500 text-sm">
            No se encontraron clientes con el criterio ingresado.
          </div>
        ) : (
          filteredClients.map((client) => (
            <div
              key={client.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-stone-900 text-base">{client.name}</h3>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(client.id)}
                    className="cursor-pointer"
                    title={client.active ? 'Haga clic para desactivar' : 'Haga clic para activar'}
                  >
                    <Badge variant={client.active ? 'success' : 'neutral'} size="sm">
                      {client.active ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                  <div className="flex items-center gap-1 font-mono text-stone-700 font-semibold bg-warm-100 px-2 py-0.5 rounded">
                    <KeyRound className="w-3.5 h-3.5 text-stone-400" />
                    <span>{client.access_code_hint || 'CÓDIGO ASIGNADO'}</span>
                  </div>

                  {client.general_preferences && (
                    <div className="flex items-center gap-1 text-amber-800 font-medium">
                      <HeartPulse className="w-3.5 h-3.5 text-amber-600" />
                      <span>{client.general_preferences}</span>
                    </div>
                  )}

                  {client.internal_notes && (
                    <div className="flex items-center gap-1 text-stone-500">
                      <FileText className="w-3.5 h-3.5 text-stone-400" />
                      <span>{client.internal_notes}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditModal(client)}
                  className="font-semibold"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL DE CREAR / EDITAR CLIENTE */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? `Editar Cliente: ${editingClient.name}` : 'Crear Nuevo Cliente'}
        description="El código de acceso se guardará con cifrado en el servidor."
      >
        <div className="space-y-4 text-left">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Nombre Completo *
            </label>
            <input
              type="text"
              placeholder="Ej: Valentín Ramiro"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-warm-200 text-sm font-semibold outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-stone-700">
                {editingClient ? 'Nuevo Código de Acceso (opcional)' : 'Código de Acceso *'}
              </label>
              <button
                type="button"
                onClick={handleGenerateRandomCode}
                className="text-[11px] font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Generar Automático</span>
              </button>
            </div>
            <input
              type="text"
              placeholder={editingClient ? 'Dejar en blanco para no cambiar' : 'Ej: RAMIRO123'}
              value={formCode}
              onChange={(e) => setFormCode(e.target.value.toUpperCase())}
              className="w-full p-2.5 rounded-xl border border-warm-200 text-sm font-mono font-bold uppercase tracking-wider outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Preferencias Habituales y Restricciones
            </label>
            <input
              type="text"
              placeholder="Ej: Sin sal, intolerante a lácteos, porción abundante"
              value={formPreferences}
              onChange={(e) => setFormPreferences(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-warm-200 text-sm outline-none focus:border-brand-500"
            />
            <p className="text-[11px] text-stone-400 mt-1">
              Estas preferencias se mostrarán siempre al preparar y despachar sus viandas.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Observaciones Internas (solo visible para administración)
            </label>
            <textarea
              rows={2}
              placeholder="Ej: Dirección, horario preferido de entrega, notas de cobro"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-warm-200 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              id="active-toggle"
              type="checkbox"
              checked={formActive}
              onChange={(e) => setFormActive(e.target.checked)}
              className="w-4 h-4 text-brand-600 rounded border-warm-300 focus:ring-brand-500"
            />
            <label htmlFor="active-toggle" className="text-xs font-bold text-stone-700 cursor-pointer">
              Cliente Activo (habilitado para pedir)
            </label>
          </div>

          <div className="pt-4 border-t border-warm-100 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button size="sm" onClick={handleSave} isLoading={isPending} className="font-bold">
              Guardar Cliente
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

