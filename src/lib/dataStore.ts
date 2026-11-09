import { isSupabaseConfigured } from './supabase/config';
import { createAdminClient } from './supabase/admin';
import {
  Client,
  Week,
  Day,
  Meal,
  Order,
  OrderItem,
  WeekWithDetails,
  OrderWithItems,
  WeekSummaryStats,
  DayMealTally,
  ClientSummary,
  WeekStatus,
} from '@/types';
import { hashAccessCode, maskAccessCode } from './security';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Local storage file path for persistent offline/local development when Supabase is not connected
const LOCAL_DB_PATH = path.join(process.cwd(), '.local-db.json');

interface LocalDatabase {
  clients: Client[];
  weeks: Week[];
  days: Day[];
  meals: Meal[];
  orders: Order[];
  order_items: OrderItem[];
  audit_logs: any[];
}

function getInitialLocalData(): LocalDatabase {
  const now = new Date().toISOString();
  
  // Clientes iniciales basados en la operatoria real del PDF (usando UUIDs estándar RFC-4122)
  const initialClients: Client[] = [
    {
      id: 'c1000000-0000-4000-a000-000000000001',
      name: 'Valentín Ramiro',
      access_code_hash: hashAccessCode('ramiro123'),
      access_code_hint: 'RAM***',
      general_preferences: 'Sin sal agregada, porción abundante',
      internal_notes: 'Retira al mediodía.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000002',
      name: 'Lidia',
      access_code_hash: hashAccessCode('lidia'),
      access_code_hint: 'LID***',
      general_preferences: 'Sin sal estricto',
      internal_notes: 'Entrega en domicilio.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000003',
      name: 'Sonia',
      access_code_hash: hashAccessCode('sonia'),
      access_code_hint: 'SON***',
      general_preferences: 'Sin lechuga en ensaladas',
      internal_notes: 'Oficina 3er piso.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000004',
      name: 'Gonzalo',
      access_code_hash: hashAccessCode('gonzalo'),
      access_code_hint: 'GON***',
      general_preferences: 'Sin queso en ningún plato',
      internal_notes: 'Intolerancia láctea.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000005',
      name: 'Ernesto',
      access_code_hash: hashAccessCode('ernesto'),
      access_code_hint: 'ERN***',
      general_preferences: 'Normal',
      internal_notes: 'A veces pide ración doble.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000006',
      name: 'Valeria G.',
      access_code_hash: hashAccessCode('valeria'),
      access_code_hint: 'VAL***',
      general_preferences: 'Plan nutricional estricto con macros',
      internal_notes: 'Viandas especiales.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000007',
      name: 'Claudia Diabet',
      access_code_hash: hashAccessCode('claudia'),
      access_code_hint: 'CLA***',
      general_preferences: 'Diabética (sin azúcar, harinas integrales)',
      internal_notes: 'Postres sin azúcar.',
      active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'c1000000-0000-4000-a000-000000000008',
      name: 'Gabriel 103',
      access_code_hash: hashAccessCode('gabriel103'),
      access_code_hint: 'GAB***',
      general_preferences: 'Normal',
      internal_notes: 'Depto 103 timbre B.',
      active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  // Semana activa (UUID estándar RFC-4122)
  const weekId = 'a1000000-0000-4000-a000-000000000001';
  const initialWeeks: Week[] = [
    {
      id: weekId,
      start_date: '2026-11-09',
      end_date: '2026-11-13',
      status: 'orders_open',
      orders_open_at: now,
      orders_close_at: null,
      created_at: now,
      updated_at: now,
    },
  ];

  const daysDef = [
    { id: 'd1000000-0000-4000-a000-000000000001', name: 'Lunes', date: '2026-11-09', order: 0 },
    { id: 'd1000000-0000-4000-a000-000000000002', name: 'Martes', date: '2026-11-10', order: 1 },
    { id: 'd1000000-0000-4000-a000-000000000003', name: 'Miércoles', date: '2026-11-11', order: 2 },
    { id: 'd1000000-0000-4000-a000-000000000004', name: 'Jueves', date: '2026-11-12', order: 3 },
    { id: 'd1000000-0000-4000-a000-000000000005', name: 'Viernes', date: '2026-11-13', order: 4 },
  ];

  const initialDays: Day[] = daysDef.map((d) => ({
    id: d.id,
    week_id: weekId,
    date: d.date,
    day_name: d.name,
    display_order: d.order,
    created_at: now,
  }));

  // Menús exactos tomados de la operatoria real del PDF
  const rawMeals = [
    // LUNES
    { d: 0, n: 'Ensalada de Mar', desc: 'Lechuga, arroz común, merluza rebozada en avena, cherry, huevo y queso', c: 'main' as const },
    { d: 0, n: 'Bombas de Papa rellenas con Queso', desc: 'Acompañadas de ensalada fresca de lechuga y tomate', c: 'main' as const },
    { d: 0, n: 'Ensalada Light', desc: 'Crutones integrales, merluza en lascas, lechuga, rúcula, cherry y queso magro', c: 'main' as const },
    { d: 0, n: 'Bombas de Brócoli y Pollo', desc: 'Rebozadas en avena con guarnición de ensalada mixta', c: 'main' as const },
    { d: 0, n: 'Ensalada César Especial', desc: 'Hojas verdes seleccionadas, pollo dorado, aderezo casero y queso en hebras', c: 'optional' as const },
    { d: 0, n: 'Pollo a la Plancha con Huevos Duros', desc: 'Pechuga grillada y ensalada a elección', c: 'optional' as const },
    { d: 0, n: 'Filet de Merluza al Horno con Verduras', desc: 'Pescado fresco con colchón de vegetales asados', c: 'optional' as const },

    // MARTES
    { d: 1, n: 'Torrejas de Arroz con Ensalada de Tomate', desc: 'Torrejitas doradas crocantes con guarnición fresca', c: 'main' as const },
    { d: 1, n: 'Tarta Caprese', desc: 'Tomate, queso mozzarella, albahaca fresca, huevo y olivas negras', c: 'main' as const },
    { d: 1, n: 'Croquetas de Zanahoria y Acelga', desc: 'Horneadas, acompañadas con ensalada fresca', c: 'main' as const },
    { d: 1, n: 'Soufflé Tricolor', desc: 'Capas suaves de zanahoria, acelga y zapallo', c: 'main' as const },
    { d: 1, n: 'Milanesa de Carne al Horno con Ensalada', desc: 'Carne tierna horneada sin fritura', c: 'optional' as const },
    { d: 1, n: 'Medallón de Carne con Puré de Zapallo', desc: 'Opción liviana y nutritiva', c: 'optional' as const },
    { d: 1, n: 'Tarta de Jamón y Queso Casera', desc: 'Masa suave con generoso relleno', c: 'optional' as const },

    // MIÉRCOLES
    { d: 2, n: 'Tarta de Empanada Criolla', desc: 'Con azúcar negra gratinada y ensalada fresca', c: 'main' as const },
    { d: 2, n: 'Zapallitos Rellenos de Arroz y Carne', desc: 'Gratinados con queso suave', c: 'main' as const },
    { d: 2, n: 'Canelones Integrales de Pollo y Espinaca', desc: 'Con salsa de tomate natural y queso gratinado', c: 'main' as const },
    { d: 2, n: 'Zapallitos Rellenos de Carne y Acelga', desc: 'Con cebolla y huevo, sin arroz', c: 'main' as const },
    { d: 2, n: 'Empanadas Árabes al Horno (3 un.)', desc: 'Carne picada al limón con masa crocante', c: 'optional' as const },
    { d: 2, n: 'Omelette con Ensalada', desc: 'Clásico de jamón y queso o verduras', c: 'optional' as const },
    { d: 2, n: 'Fajitas de Pollo con Vegetales', desc: 'Tiras de pollo salteadas con morrón y cebolla', c: 'optional' as const },

    // JUEVES
    { d: 3, n: 'Merluza a la Crema de Puerros', desc: 'Acompañada de papas noisette doradas', c: 'main' as const },
    { d: 3, n: 'Merluza a la Mediterránea', desc: 'Con cherrys, aceitunas, ajo y albahaca, acompañada de arroz integral', c: 'main' as const },
    { d: 3, n: 'Tallarines Integrales al Wok', desc: 'Con brócoli, zanahoria, zucchini, cebolla y trozos de pollo', c: 'main' as const },
    { d: 3, n: 'Costeletas con Ensalada Mixta', desc: 'Costeletas tiernas a la plancha', c: 'main' as const },
    { d: 3, n: 'Sorrentinos Caseros con Salsa a Elección', desc: 'Caprese o jamón y queso con salsa roja, mixta o crema', c: 'optional' as const },
    { d: 3, n: 'Medallón de Carne con Verduras al Vapor', desc: 'Menú ligero bajo en calorías', c: 'optional' as const },
    { d: 3, n: 'Milanesa de Soja con Arroz Cremoso', desc: 'Opción 100% vegetariana', c: 'optional' as const },

    // VIERNES
    { d: 4, n: 'Barroluco de Carne con Fritas', desc: 'Clásico sándwich caliente de carne con queso fundido y papas', c: 'main' as const },
    { d: 4, n: 'Matambre de Cerdo a la Pizza', desc: 'Con salsa, queso y puré de papas cremoso', c: 'main' as const },
    { d: 4, n: 'Hamburguesa de Lentejas a la Napo', desc: 'Tomate y queso con ensalada de repollo morado, zanahoria y manzana verde', c: 'main' as const },
    { d: 4, n: 'Matambre de Cerdo al Limón con Calabaza Asada', desc: 'Cocido al horno bien tierno', c: 'main' as const },
    { d: 4, n: 'Tarta de Zapallitos con Huevo y Queso', desc: 'Porción individual con masa casera', c: 'optional' as const },
    { d: 4, n: 'Bife de Carne a la Plancha con Guarnición', desc: 'Acompañado de papas al horno o ensalada', c: 'optional' as const },
    { d: 4, n: 'Empanadas de Jamón y Queso / Criollas', desc: 'Porción de 3 empanadas al horno', c: 'optional' as const },
  ];

  let mealCounter = 1;
  const initialMeals: Meal[] = rawMeals.map((rm) => {
    const mealId = `e1000000-0000-4000-a000-${String(mealCounter++).padStart(12, '0')}`;
    const day = initialDays[rm.d];
    return {
      id: mealId,
      day_id: day.id,
      name: rm.n,
      description: rm.desc,
      category: rm.c,
      display_order: mealCounter,
      active: true,
      created_at: now,
    };
  });

  return {
    clients: initialClients,
    weeks: initialWeeks,
    days: initialDays,
    meals: initialMeals,
    orders: [],
    order_items: [],
    audit_logs: [],
  };
}

// Singleton global para mantener los datos en memoria viva durante todo el ciclo de ejecución
const globalForDb = globalThis as unknown as {
  localDbInstance?: LocalDatabase;
};

function loadLocalDb(): LocalDatabase {
  if (globalForDb.localDbInstance) {
    return globalForDb.localDbInstance;
  }

  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const data = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
      const parsed: LocalDatabase = JSON.parse(data);

      // Auto-migración si contenía IDs antiguos no compatibles con UUID
      if (parsed.weeks && parsed.weeks.some((w: any) => w.id.startsWith('w1000'))) {
        globalForDb.localDbInstance = getInitialLocalData();
        saveLocalDb(globalForDb.localDbInstance);
        return globalForDb.localDbInstance;
      }

      globalForDb.localDbInstance = parsed;
      return globalForDb.localDbInstance!;
    }
  } catch (err) {
    console.warn('No se pudo cargar .local-db.json, usando memoria:', err);
  }

  globalForDb.localDbInstance = getInitialLocalData();
  saveLocalDb(globalForDb.localDbInstance);
  return globalForDb.localDbInstance;
}

let saveDebounceTimer: NodeJS.Timeout | null = null;

function saveLocalDb(db: LocalDatabase) {
  globalForDb.localDbInstance = db;
  // Guardado asíncrono para no bloquear el hilo de ejecución principal
  if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    try {
      fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf-8', (err) => {
        if (err) console.warn('Error al escribir .local-db.json:', err);
      });
    } catch (err) {
      console.warn('No se pudo persistir .local-db.json:', err);
    }
  }, 20);
}

// ----------------------------------------------------
// EXPORTED REPOSITORY FUNCTIONS
// ----------------------------------------------------

export async function dbFindClientByCodeHash(hash: string): Promise<Client | null> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('access_code_hash', hash)
      .eq('active', true)
      .maybeSingle();

    if (error) {
      console.error('Error dbFindClientByCodeHash en Supabase:', error);
      return null;
    }
    return data;
  }

  const db = loadLocalDb();
  return db.clients.find((c) => c.access_code_hash === hash && c.active) || null;
}

export async function dbFindClientById(id: string): Promise<Client | null> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase.from('clients').select('*').eq('id', id).maybeSingle();
    return data;
  }

  const db = loadLocalDb();
  return db.clients.find((c) => c.id === id) || null;
}

export async function dbGetAllClients(): Promise<Client[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase.from('clients').select('*').order('name', { ascending: true });
    return data || [];
  }

  const db = loadLocalDb();
  return [...db.clients].sort((a, b) => a.name.localeCompare(b.name));
}

export async function dbCreateClient(clientData: {
  name: string;
  access_code: string;
  general_preferences?: string;
  internal_notes?: string;
  active?: boolean;
}): Promise<Client> {
  const hash = hashAccessCode(clientData.access_code);
  const hint = maskAccessCode(clientData.access_code);
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('clients')
      .insert({
        name: clientData.name,
        access_code_hash: hash,
        access_code_hint: hint,
        general_preferences: clientData.general_preferences || '',
        internal_notes: clientData.internal_notes || '',
        active: clientData.active ?? true,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  const db = loadLocalDb();
  const newClient: Client = {
    id: crypto.randomUUID(),
    name: clientData.name,
    access_code_hash: hash,
    access_code_hint: hint,
    general_preferences: clientData.general_preferences || '',
    internal_notes: clientData.internal_notes || '',
    active: clientData.active ?? true,
    created_at: now,
    updated_at: now,
  };

  db.clients.push(newClient);
  saveLocalDb(db);
  return newClient;
}

export async function dbUpdateClient(
  id: string,
  clientData: {
    name: string;
    access_code?: string;
    general_preferences?: string;
    internal_notes?: string;
    active?: boolean;
  }
): Promise<Client> {
  const now = new Date().toISOString();
  const updatePayload: any = {
    name: clientData.name,
    general_preferences: clientData.general_preferences ?? '',
    internal_notes: clientData.internal_notes ?? '',
    active: clientData.active ?? true,
    updated_at: now,
  };

  if (clientData.access_code) {
    updatePayload.access_code_hash = hashAccessCode(clientData.access_code);
    updatePayload.access_code_hint = maskAccessCode(clientData.access_code);
  }

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('clients')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  const db = loadLocalDb();
  const index = db.clients.findIndex((c) => c.id === id);
  if (index === -1) throw new Error('Cliente no encontrado');

  db.clients[index] = {
    ...db.clients[index],
    ...updatePayload,
  };
  saveLocalDb(db);
  return db.clients[index];
}

export async function dbToggleClientActive(id: string): Promise<Client> {
  const client = await dbFindClientById(id);
  if (!client) throw new Error('Cliente no encontrado');
  return dbUpdateClient(id, { name: client.name, active: !client.active });
}

// ----------------------------------------------------
// WEEKS, DAYS & MEALS
// ----------------------------------------------------

export async function dbGetActiveWeek(): Promise<WeekWithDetails | null> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: weeks } = await supabase
      .from('weeks')
      .select('*, days(*, meals(*))')
      .in('status', ['orders_open', 'published', 'orders_closed'])
      .order('start_date', { ascending: false });

    if (!weeks || weeks.length === 0) return null;

    const active = weeks.find((w: any) => w.status === 'orders_open') || weeks[0];
    
    active.days.sort((a: any, b: any) => a.display_order - b.display_order);
    active.days.forEach((day: any) => {
      day.meals.sort((a: any, b: any) => a.display_order - b.display_order);
    });

    return active as WeekWithDetails;
  }

  const db = loadLocalDb();
  const activeWeek =
    db.weeks.find((w) => w.status === 'orders_open') ||
    db.weeks.find((w) => w.status === 'published') ||
    db.weeks.find((w) => w.status === 'orders_closed') ||
    db.weeks[0];

  if (!activeWeek) return null;
  return buildWeekWithDetails(db, activeWeek.id);
}

export async function dbGetAllWeeks(): Promise<Week[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('weeks')
      .select('*')
      .order('start_date', { ascending: false });
    return data || [];
  }

  const db = loadLocalDb();
  return [...db.weeks].sort((a, b) => b.start_date.localeCompare(a.start_date));
}

export async function dbGetWeekWithDetails(weekId: string): Promise<WeekWithDetails | null> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: week } = await supabase
      .from('weeks')
      .select('*, days(*, meals(*))')
      .eq('id', weekId)
      .maybeSingle();

    if (!week) return null;
    week.days.sort((a: any, b: any) => a.display_order - b.display_order);
    week.days.forEach((day: any) => {
      day.meals.sort((a: any, b: any) => a.display_order - b.display_order);
    });
    return week as WeekWithDetails;
  }

  const db = loadLocalDb();
  return buildWeekWithDetails(db, weekId);
}

function buildWeekWithDetails(db: LocalDatabase, weekId: string): WeekWithDetails | null {
  const week = db.weeks.find((w) => w.id === weekId);
  if (!week) return null;

  const days = db.days
    .filter((d) => d.week_id === weekId)
    .sort((a, b) => a.display_order - b.display_order);

  const daysWithMeals = days.map((day) => {
    const meals = db.meals
      .filter((m) => m.day_id === day.id)
      .sort((a, b) => a.display_order - b.display_order);
    return {
      ...day,
      meals,
    };
  });

  return {
    ...week,
    days: daysWithMeals,
  };
}

export async function dbCreateWeek(data: {
  start_date: string;
  end_date: string;
  days: {
    date: string;
    day_name: string;
    display_order: number;
    meals: {
      name: string;
      description: string;
      category: 'main' | 'optional';
      display_order: number;
      active: boolean;
    }[];
  }[];
}): Promise<WeekWithDetails> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: week, error: weekErr } = await supabase
      .from('weeks')
      .insert({
        start_date: data.start_date,
        end_date: data.end_date,
        status: 'draft',
      })
      .select()
      .single();

    if (weekErr) throw new Error(weekErr.message);

    for (const d of data.days) {
      const { data: day, error: dayErr } = await supabase
        .from('days')
        .insert({
          week_id: week.id,
          date: d.date,
          day_name: d.day_name,
          display_order: d.display_order,
        })
        .select()
        .single();

      if (dayErr) throw new Error(dayErr.message);

      if (d.meals && d.meals.length > 0) {
        const mealInserts = d.meals.map((m) => ({
          day_id: day.id,
          name: m.name,
          description: m.description || '',
          category: m.category,
          display_order: m.display_order,
          active: m.active ?? true,
        }));
        await supabase.from('meals').insert(mealInserts);
      }
    }

    return (await dbGetWeekWithDetails(week.id))!;
  }

  const db = loadLocalDb();
  const weekId = crypto.randomUUID();
  const newWeek: Week = {
    id: weekId,
    start_date: data.start_date,
    end_date: data.end_date,
    status: 'draft',
    orders_open_at: null,
    orders_close_at: null,
    created_at: now,
    updated_at: now,
  };

  db.weeks.push(newWeek);

  data.days.forEach((d, dIdx) => {
    const dayId = crypto.randomUUID();
    db.days.push({
      id: dayId,
      week_id: weekId,
      date: d.date,
      day_name: d.day_name,
      display_order: d.display_order,
      created_at: now,
    });

    d.meals.forEach((m) => {
      db.meals.push({
        id: crypto.randomUUID(),
        day_id: dayId,
        name: m.name,
        description: m.description,
        category: m.category,
        display_order: m.display_order,
        active: m.active,
        created_at: now,
      });
    });
  });

  saveLocalDb(db);
  return buildWeekWithDetails(db, weekId)!;
}

export async function dbUpdateWeekStatus(weekId: string, status: WeekStatus): Promise<Week> {
  const now = new Date().toISOString();
  const updatePayload: any = { status, updated_at: now };

  if (status === 'orders_open') {
    updatePayload.orders_open_at = now;
  } else if (status === 'orders_closed') {
    updatePayload.orders_close_at = now;
  }

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('weeks')
      .update(updatePayload)
      .eq('id', weekId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  const db = loadLocalDb();
  const week = db.weeks.find((w) => w.id === weekId);
  if (!week) throw new Error('Semana no encontrada');

  Object.assign(week, updatePayload);
  saveLocalDb(db);
  return week;
}

export async function dbDuplicateWeek(
  sourceWeekId: string,
  newStartDate: string,
  newEndDate: string
): Promise<WeekWithDetails> {
  const source = await dbGetWeekWithDetails(sourceWeekId);
  if (!source) throw new Error('Semana fuente no encontrada');

  const targetStart = new Date(newStartDate);

  const daysToClone = source.days.map((day, idx) => {
    const targetDate = new Date(targetStart);
    targetDate.setDate(targetStart.getDate() + idx);
    const dateStr = targetDate.toISOString().split('T')[0];

    return {
      date: dateStr,
      day_name: day.day_name,
      display_order: day.display_order,
      meals: day.meals.map((m) => ({
        name: m.name,
        description: m.description,
        category: m.category,
        display_order: m.display_order,
        active: m.active,
      })),
    };
  });

  return dbCreateWeek({
    start_date: newStartDate,
    end_date: newEndDate,
    days: daysToClone,
  });
}

// ----------------------------------------------------
// ORDERS & ORDER ITEMS
// ----------------------------------------------------

export async function dbGetClientOrderForWeek(
  clientId: string,
  weekId: string
): Promise<OrderWithItems | null> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: order } = await supabase
      .from('orders')
      .select('*, items:order_items(*, meal:meals(*), day:days(*))')
      .eq('client_id', clientId)
      .eq('week_id', weekId)
      .maybeSingle();

    return order as OrderWithItems | null;
  }

  const db = loadLocalDb();
  const order = db.orders.find((o) => o.client_id === clientId && o.week_id === weekId);
  if (!order) return null;

  const items: any[] = db.order_items
    .filter((i) => i.order_id === order.id)
    .map((item) => {
      const meal = db.meals.find((m) => m.id === item.meal_id);
      const day = db.days.find((d) => d.id === item.day_id);
      return {
        ...item,
        meal,
        day,
      };
    });

  return {
    ...order,
    items,
  };
}

export async function dbSaveClientOrder(
  clientId: string,
  weekId: string,
  items: {
    day_id: string;
    meal_id: string;
    comments: string;
    quantity: number;
  }[]
): Promise<OrderWithItems> {
  const now = new Date().toISOString();

  // Validar que la semana esté en estado 'orders_open'
  const week = await dbGetWeekWithDetails(weekId);
  if (!week) throw new Error('Semana no encontrada');
  if (week.status !== 'orders_open') {
    throw new Error('La recepción de pedidos para esta semana está cerrada.');
  }

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();

    // 1. Upsert Order
    const { data: existingOrder } = await supabase
      .from('orders')
      .select('id')
      .eq('client_id', clientId)
      .eq('week_id', weekId)
      .maybeSingle();

    let orderId: string;
    if (existingOrder) {
      orderId = existingOrder.id;
      await supabase
        .from('orders')
        .update({
          status: 'confirmed',
          confirmed_at: now,
          updated_at: now,
        })
        .eq('id', orderId);

      await supabase.from('order_items').delete().eq('order_id', orderId);
    } else {
      const { data: newOrder, error: orderErr } = await supabase
        .from('orders')
        .insert({
          client_id: clientId,
          week_id: weekId,
          status: 'confirmed',
          confirmed_at: now,
        })
        .select()
        .single();

      if (orderErr) throw new Error(orderErr.message);
      orderId = newOrder.id;
    }

    // 2. Insertar Order Items
    const itemInserts = items.map((it) => ({
      order_id: orderId,
      day_id: it.day_id,
      meal_id: it.meal_id,
      comments: it.comments || '',
      quantity: it.quantity || 1,
    }));

    const { error: itemsErr } = await supabase.from('order_items').insert(itemInserts);
    if (itemsErr) throw new Error(itemsErr.message);

    return (await dbGetClientOrderForWeek(clientId, weekId))!;
  }

  // Local DB implementation
  const db = loadLocalDb();
  let existing = db.orders.find((o) => o.client_id === clientId && o.week_id === weekId);
  let orderId: string;

  if (existing) {
    orderId = existing.id;
    existing.status = 'confirmed';
    existing.confirmed_at = now;
    existing.updated_at = now;
    db.order_items = db.order_items.filter((i) => i.order_id !== orderId);
  } else {
    orderId = crypto.randomUUID();
    existing = {
      id: orderId,
      client_id: clientId,
      week_id: weekId,
      status: 'confirmed',
      confirmed_at: now,
      created_at: now,
      updated_at: now,
    };
    db.orders.push(existing);
  }

  items.forEach((it) => {
    db.order_items.push({
      id: crypto.randomUUID(),
      order_id: orderId,
      day_id: it.day_id,
      meal_id: it.meal_id,
      comments: it.comments || '',
      quantity: it.quantity || 1,
      created_at: now,
    });
  });

  saveLocalDb(db);
  return (await dbGetClientOrderForWeek(clientId, weekId))!;
}

// ----------------------------------------------------
// DASHBOARD METRICS & SUMMARY STATS (OPTIMIZADO EN 1 PASO)
// ----------------------------------------------------

export async function dbGetWeekSummaryStats(weekId: string): Promise<WeekSummaryStats> {
  const week = await dbGetWeekWithDetails(weekId);
  if (!week) throw new Error('Semana no encontrada');

  const clients = await dbGetAllClients();
  const activeClients = clients.filter((c) => c.active);

  const clientsResponded: ClientSummary[] = [];
  const clientsPending: ClientSummary[] = [];

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: orders } = await supabase
      .from('orders')
      .select('*, items:order_items(*, meal:meals(*), day:days(*))')
      .eq('week_id', weekId)
      .eq('status', 'confirmed');

    const ordersMap = new Map((orders || []).map((o: any) => [o.client_id, o]));

    for (const client of activeClients) {
      const order = ordersMap.get(client.id) as OrderWithItems | undefined;
      if (order) {
        clientsResponded.push({
          id: client.id,
          name: client.name,
          general_preferences: client.general_preferences || '',
          internal_notes: client.internal_notes || '',
          active: client.active,
          access_code_hint: client.access_code_hint || '',
          has_order: true,
          order,
        });
      } else {
        clientsPending.push({
          id: client.id,
          name: client.name,
          general_preferences: client.general_preferences || '',
          internal_notes: client.internal_notes || '',
          active: client.active,
          access_code_hint: client.access_code_hint || '',
          has_order: false,
        });
      }
    }
  } else {
    const db = loadLocalDb();
    const confirmedOrders = db.orders.filter(
      (o) => o.week_id === weekId && o.status === 'confirmed'
    );
    const ordersMap = new Map();
    for (const ord of confirmedOrders) {
      const items = db.order_items
        .filter((i) => i.order_id === ord.id)
        .map((item) => ({
          ...item,
          meal: db.meals.find((m) => m.id === item.meal_id),
          day: db.days.find((d) => d.id === item.day_id),
        }));
      ordersMap.set(ord.client_id, { ...ord, items });
    }

    for (const client of activeClients) {
      const order = ordersMap.get(client.id);
      if (order) {
        clientsResponded.push({
          id: client.id,
          name: client.name,
          general_preferences: client.general_preferences || '',
          internal_notes: client.internal_notes || '',
          active: client.active,
          access_code_hint: client.access_code_hint || '',
          has_order: true,
          order,
        });
      } else {
        clientsPending.push({
          id: client.id,
          name: client.name,
          general_preferences: client.general_preferences || '',
          internal_notes: client.internal_notes || '',
          active: client.active,
          access_code_hint: client.access_code_hint || '',
          has_order: false,
        });
      }
    }
  }

  const totalClients = activeClients.length;
  const respondedCount = clientsResponded.length;
  const pendingCount = clientsPending.length;
  const completionPercentage = totalClients > 0 ? Math.round((respondedCount / totalClients) * 100) : 0;

  return {
    week,
    totalClients,
    respondedCount,
    pendingCount,
    confirmedCount: respondedCount,
    completionPercentage,
    clientsResponded,
    clientsPending,
  };
}

export async function dbGetDayMealTally(weekId: string): Promise<DayMealTally[]> {
  const week = await dbGetWeekWithDetails(weekId);
  if (!week) return [];

  const clients = await dbGetAllClients();
  const clientMap = new Map(clients.map((c) => [c.id, c.name]));

  // Indexar pedidos en 1 solo paso O(N)
  const itemsByDayAndMeal = new Map<string, { clientName: string; comments: string; quantity: number }[]>();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: items } = await supabase
      .from('order_items')
      .select('*, order:orders!inner(client_id, week_id, status)')
      .eq('order.week_id', weekId)
      .eq('order.status', 'confirmed');

    if (items) {
      for (const it of items) {
        const key = `${it.day_id}_${it.meal_id}`;
        const list = itemsByDayAndMeal.get(key) || [];
        list.push({
          clientName: clientMap.get(it.order.client_id) || 'Cliente',
          comments: it.comments || '',
          quantity: it.quantity || 1,
        });
        itemsByDayAndMeal.set(key, list);
      }
    }
  } else {
    const db = loadLocalDb();
    const confirmedOrderMap = new Map(
      db.orders
        .filter((o) => o.week_id === weekId && o.status === 'confirmed')
        .map((o) => [o.id, o.client_id])
    );

    for (const it of db.order_items) {
      const clientId = confirmedOrderMap.get(it.order_id);
      if (clientId) {
        const key = `${it.day_id}_${it.meal_id}`;
        const list = itemsByDayAndMeal.get(key) || [];
        list.push({
          clientName: clientMap.get(clientId) || 'Cliente',
          comments: it.comments || '',
          quantity: it.quantity || 1,
        });
        itemsByDayAndMeal.set(key, list);
      }
    }
  }

  const result: DayMealTally[] = [];

  for (const day of week.days) {
    const dayTally: DayMealTally = {
      dayId: day.id,
      dayName: day.day_name,
      date: day.date,
      meals: [],
    };

    for (const meal of day.meals) {
      const key = `${day.id}_${meal.id}`;
      const clientsForMeal = itemsByDayAndMeal.get(key) || [];
      const totalQuantity = clientsForMeal.reduce((sum, c) => sum + c.quantity, 0);

      dayTally.meals.push({
        mealId: meal.id,
        mealName: meal.name,
        category: meal.category,
        totalQuantity,
        clients: clientsForMeal,
      });
    }

    result.push(dayTally);
  }

  return result;
}
