import { z } from "zod";

export const loginCodeSchema = z.object({
  code: z
    .string()
    .min(1, "Por favor, ingresá tu código de acceso")
    .max(50, "El código es demasiado largo")
    .trim(),
});

export const adminLoginSchema = z.object({
  username: z.string().min(1, "El usuario es obligatorio").trim(),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const clientCreateSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100)
    .trim(),
  access_code: z
    .string()
    .min(3, "El código debe tener al menos 3 caracteres")
    .max(50)
    .trim(),
  general_preferences: z.string().max(500).default(""),
  internal_notes: z.string().max(1000).default(""),
  active: z.boolean().default(true),
});

export const clientUpdateSchema = z.object({
  id: z.string().min(1, "ID de cliente inválido"),
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100)
    .trim(),
  access_code: z.string().min(3).max(50).trim().optional().or(z.literal("")),
  general_preferences: z.string().max(500).default(""),
  internal_notes: z.string().max(1000).default(""),
  active: z.boolean().default(true),
});

export const mealInputSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1, "El nombre del plato es obligatorio").max(200).trim(),
  description: z.string().max(500).default(""),
  category: z.enum(["main", "optional"]).default("main"),
  display_order: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
});

export const dayInputSchema = z.object({
  id: z.string().min(1).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha inválido (YYYY-MM-DD)"),
  day_name: z.string().min(1, "El nombre del día es obligatorio").max(50),
  display_order: z.number().int().min(0).default(0),
  meals: z
    .array(mealInputSchema)
    .min(1, "Debe haber al menos un plato configurado por día"),
});

export const weekCreateSchema = z.object({
  start_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha de inicio inválida"),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha de fin inválida"),
  days: z
    .array(dayInputSchema)
    .min(1, "La semana debe contener al menos un día"),
});

export const weekStatusUpdateSchema = z.object({
  week_id: z.string().min(1, "ID de semana inválido"),
  status: z.enum([
    "draft",
    "published",
    "orders_open",
    "orders_closed",
    "archived",
  ]),
});

export const orderItemSubmissionSchema = z.object({
  day_id: z.string().min(1, "Debe seleccionar un día válido"),
  meal_id: z.string().min(1, "Debe seleccionar un plato válido"),
  comments: z
    .string()
    .max(400, "El comentario no puede superar los 400 caracteres")
    .default(""),
  quantity: z.number().int().min(1).max(10).default(1),
});

export const orderSubmissionSchema = z.object({
  week_id: z.string().min(1, "ID de semana inválido"),
  items: z
    .array(orderItemSubmissionSchema)
    .min(1, "Debés seleccionar al menos una vianda"),
});
