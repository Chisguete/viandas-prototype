export type WeekStatus = 'draft' | 'published' | 'orders_open' | 'orders_closed' | 'archived';

export type MealCategory = 'main' | 'optional';

export type OrderStatus = 'draft' | 'confirmed' | 'cancelled';

export interface Client {
  id: string;
  name: string;
  access_code_hash: string;
  access_code_hint?: string | null;
  general_preferences?: string;
  internal_notes?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Week {
  id: string;
  start_date: string; // ISO date YYYY-MM-DD
  end_date: string;   // ISO date YYYY-MM-DD
  status: WeekStatus;
  orders_open_at?: string | null;
  orders_close_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Day {
  id: string;
  week_id: string;
  date: string;       // ISO date YYYY-MM-DD
  day_name: string;   // e.g., 'Lunes'
  display_order: number;
  created_at: string;
}

export interface Meal {
  id: string;
  day_id: string;
  name: string;
  description: string;
  category: MealCategory;
  display_order: number;
  active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  client_id: string;
  week_id: string;
  status: OrderStatus;
  confirmed_at: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  day_id: string;
  meal_id: string;
  comments: string;
  quantity: number;
  created_at: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entity_id?: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

// Composite / View types
export interface DayWithMeals extends Day {
  meals: Meal[];
}

export interface WeekWithDetails extends Week {
  days: DayWithMeals[];
}

export interface OrderItemWithMeal extends OrderItem {
  meal?: Meal;
  day?: Day;
}

export interface OrderWithItems extends Order {
  items: OrderItemWithMeal[];
}

export interface ClientSummary {
  id: string;
  name: string;
  general_preferences: string;
  internal_notes: string;
  active: boolean;
  access_code_hint?: string;
  has_order: boolean;
  order?: OrderWithItems;
}

export interface WeekSummaryStats {
  week: Week;
  totalClients: number;
  respondedCount: number;
  pendingCount: number;
  confirmedCount: number;
  completionPercentage: number;
  clientsResponded: ClientSummary[];
  clientsPending: ClientSummary[];
}

export interface DayMealTally {
  dayId: string;
  dayName: string;
  date: string;
  meals: {
    mealId: string;
    mealName: string;
    category: MealCategory;
    totalQuantity: number;
    clients: {
      clientName: string;
      comments: string;
      quantity: number;
    }[];
  }[];
}

// Auth & Session
export interface ClientSession {
  type: 'client';
  clientId: string;
  clientName: string;
  generalPreferences?: string;
  createdAt: number;
}

export interface AdminSession {
  type: 'admin';
  adminUsername: string;
  createdAt: number;
}

export type AuthSession = ClientSession | AdminSession;

