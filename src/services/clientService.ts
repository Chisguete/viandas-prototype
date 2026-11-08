import {
  dbGetAllClients,
  dbFindClientById,
  dbCreateClient,
  dbUpdateClient,
  dbToggleClientActive,
} from '@/lib/dataStore';
import { Client } from '@/types';

export async function getAllClients(): Promise<Client[]> {
  return dbGetAllClients();
}

export async function getClientById(id: string): Promise<Client | null> {
  return dbFindClientById(id);
}

export async function createNewClient(data: {
  name: string;
  access_code: string;
  general_preferences?: string;
  internal_notes?: string;
  active?: boolean;
}): Promise<Client> {
  return dbCreateClient(data);
}

export async function updateClientData(
  id: string,
  data: {
    name: string;
    access_code?: string;
    general_preferences?: string;
    internal_notes?: string;
    active?: boolean;
  }
): Promise<Client> {
  return dbUpdateClient(id, data);
}

export async function toggleClientActive(id: string): Promise<Client> {
  return dbToggleClientActive(id);
}

