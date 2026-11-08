import React from 'react';
import { dbGetAllClients } from '@/lib/dataStore';
import { ClientManager } from '@/components/admin/ClientManager';

export default async function AdminClientesPage() {
  const clients = await dbGetAllClients();
  return <ClientManager initialClients={clients} />;
}

