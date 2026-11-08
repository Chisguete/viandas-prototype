# 🍱 Sistema Web de Gestión de Viandas

Plataforma integral, moderna y segura para la administración y recepción de pedidos semanales de viandas caseras. Reemplaza por completo el flujo informal de WhatsApp y transcripciones manuales en planillas de cálculo, automatizando la selección, consolidación y exportación para cocina y despacho.

---

## 🚀 Características Principales

### 1. Acceso de Clientes sin Fricción
- **Sin registro ni contraseñas:** El cliente accede con su código personal único (ej: `RAMIRO123`, `LIDIA`, etc.).
- **Seguridad Criptográfica:** Los códigos nunca se guardan en texto plano. Se procesan con normalización Unicode y hash unidireccional HMAC-SHA256 con Salt en el servidor.
- **Sesión Segura:** Emisión de cookie HTTP-only firmada, con protección contra manipulación y duración de 7 días.
- **Protección contra Fuerza Bruta:** Limitador de intentos por ventana de tiempo (máximo 5 intentos fallidos en 5 minutos).
- **Aislamiento de Clientes:** Ningún cliente puede ver ni modificar pedidos de otros.

### 2. Experiencia del Cliente (Mobile-First & Accesible)
- **Diseño limpio y amigable:** Tipografía grande, áreas táctiles amplias (mínimo 48px), ideal para personas mayores o con poca familiaridad técnica.
- **Navegación Día por Día:** Visualización clara de opciones principales con foto/descripción y botón de un toque.
- **Opciones Especiales Separadas:** Sección dedicada "Prefiero elegir una opción especial / plato alternativo" sin mezclar visualmente con los platos principales.
- **Observaciones y Modificaciones:** Cuadro para notas por día (ej: "Sin sal", "Sin queso", "Con ensalada") con chips de sugerencia rápida.
- **Recuperación de Elecciones:** Si el cliente vuelve a ingresar mientras los pedidos siguen abiertos, recupera su pedido anterior para revisarlo o modificarlo.
- **Resumen Completo y Confirmación:** Paso final con detalle de cada día y botón con protección contra dobles clics.

### 3. Panel de Administración
- **Apertura y Cierre Manual de Pedidos:** Botón prominente de un clic para abrir o cerrar la recepción de pedidos en cualquier momento.
- **Protección de Estado en Servidor:** Si la semana está cerrada, el backend rechaza categóricamente cualquier intento de inserción o modificación.
- **Dashboard en Tiempo Real:** Métricas clave (total clientes, cantidad que respondieron, % de avance, pendientes, total viandas).
- **Control de Respuestas:** Listado detallado de quiénes respondieron y quiénes faltan, con botón para enviar recordatorio personalizado por WhatsApp con un solo clic.
- **Enlace de Difusión:** Generador de enlace con mensaje preformateado para compartir por WhatsApp o copiar al portapapeles.
- **Gestión de Menús:** Creación de semanas con días y platos dinámicos, duplicación automática de semanas anteriores en 1 clic y guardado en borrador.
- **Gestión de Clientes:** CRUD de clientes, generación de códigos, preferencias habituales (mostradas en cocina) y notas internas.

### 4. Motor de Exportación a Excel (.xlsx)
Generación directa desde la base de datos con `exceljs`, formateado profesionalmente para trabajo diario de cocina y despacho:
1. **Hoja 1: Resumen por Día y Plato (Cocina):** Agrupado por día con cantidades totales por plato y el listado detallado de clientes con sus observaciones individuales (ej: `• Lidia [💬 Sin sal]`).
2. **Hoja 2: Detalle por Cliente (Despacho):** Matriz cliente x días de la semana con selecciones, preferencias generales y listado de clientes pendientes.
3. **Hoja 3: Resumen General Semanal:** Consolidado numérico de viandas totales a preparar.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Framework** | Next.js 15 (App Router, Server Actions, Route Handlers) |
| **Frontend** | React 19, TypeScript, Tailwind CSS, Lucide React |
| **Validación** | Zod |
| **Base de Datos** | PostgreSQL en Supabase / Persistencia local estructurada |
| **Seguridad** | Criptografía Node (HMAC-SHA256, timingSafeEqual, cookies HTTP-only) |
| **Exportación** | ExcelJS (generación nativa de .xlsx con estilos) |
| **Despliegue** | Vercel (Frontend + Serverless) y Supabase (PostgreSQL) |

---

## 📂 Estructura del Proyecto

```
viandas-prototype/
├── supabase/
│   ├── migrations/
│   │   ├── 20261107000001_initial_schema.sql    # Tablas, índices, triggers
│   │   └── 20261107000002_rls_and_policies.sql   # Políticas RLS
│   └── seed.sql                                  # Datos iniciales reales
├── src/
│   ├── app/
│   │   ├── (auth)/page.tsx                       # Acceso por código (cliente / admin)
│   │   ├── (client)/
│   │   │   ├── layout.tsx                        # Layout de cliente con navbar simple
│   │   │   └── pedido/page.tsx                   # Wizard de pedido semanal
│   │   ├── admin/
│   │   │   ├── layout.tsx                        # Layout administrativo con tabs
│   │   │   ├── page.tsx                          # Dashboard de pedidos y control
│   │   │   ├── menus/page.tsx                    # Listado de menús y duplicación
│   │   │   ├── menus/nuevo/page.tsx              # Creador de menú semanal
│   │   │   ├── clientes/page.tsx                 # Gestor de clientes y códigos
│   │   │   └── exportar/route.ts                 # Descarga directa de Excel (.xlsx)
│   │   ├── actions/                              # Server Actions (Auth, Orders, Admin)
│   │   └── globals.css                           # Estilos Tailwind y personalizaciones
│   ├── components/
│   │   ├── ui/                                   # Button, Input, Modal, Card, Badge
│   │   ├── client/                               # ClientOrderWizard
│   │   └── admin/                                # AdminDashboardClient, ClientManager, etc.
│   ├── lib/
│   │   ├── dataStore.ts                          # Capa de datos dual (Supabase + Local)
│   │   ├── security.ts                           # Hasheo criptográfico y timing-safety
│   │   ├── session.ts                            # Manejo de cookies y tokens firmados
│   │   ├── rateLimit.ts                          # Limitador anti-fuerza bruta
│   │   └── utils.ts                              # Formateo de fechas y clases
│   ├── services/
│   │   ├── authService.ts                        # Lógica de login y sesiones
│   │   ├── weekService.ts                        # Lógica de menús y semanas
│   │   ├── orderService.ts                       # Lógica de pedidos y conteos
│   │   ├── clientService.ts                      # Lógica de clientes
│   │   └── excelService.ts                       # Generador de hojas Excel con ExcelJS
│   ├── types/index.ts                            # Interfaces TypeScript
│   └── schemas/index.ts                          # Validadores Zod
├── test-suite.ts                                 # Suite de verificación automatizada
└── README.md
```

---

## ⚡ Instalación y Puesta en Marcha

### 1. Clonar e Instalar Dependencias
```bash
npm install
```

### 2. Variables de Entorno
Copiá el archivo `.env.example` a `.env.local`:
```bash
cp .env.example .env.local
```

Configuración básica predeterminada (para desarrollo local funciona sin servicios externos):
```env
ADMIN_ACCESS_CODE=admin123
SESSION_SECRET=viandas_super_secret_session_key_987654321
ACCESS_CODE_SALT=viandas_app_secure_salt_2026
```

### 3. Ejecutar en Desarrollo
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

### 4. Ejecutar Suite de Pruebas Automatizadas
Verifica autenticación, rate limiting, flujo de pedido, bloqueo de pedidos cerrados, KPIs de administración y exportación a Excel:
```bash
npm test
```

---

## 🔑 Códigos de Prueba Preconfigurados

Podés ingresar en la pantalla inicial con cualquiera de estos códigos:

| Tipo | Código | Nombre / Rol | Preferencias |
|---|---|---|---|
| **Admin** | `admin123` | Administrador | Acceso total al dashboard |
| **Cliente** | `RAMIRO123` | Valentín Ramiro | Sin sal, porción abundante |
| **Cliente** | `LIDIA` | Lidia | Sin sal estricto |
| **Cliente** | `SONIA` | Sonia | Sin lechuga |
| **Cliente** | `GONZALO` | Gonzalo | Sin queso |
| **Cliente** | `VALERIA` | Valeria G. | Plan nutricional estricto |
| **Cliente** | `CLAUDIA` | Claudia Diabet | Menú diabético |
| **Cliente** | `GABRIEL103` | Gabriel 103 | Normal (Depto 103) |

---

## 🗄️ Configuración de Supabase (Producción)

1. Creá un nuevo proyecto en [supabase.com](https://supabase.com).
2. Andá a **SQL Editor** en el panel de Supabase.
3. Ejecutá en orden:
   - `supabase/migrations/20261107000001_initial_schema.sql` (crea tablas, índices y triggers).
   - `supabase/migrations/20261107000002_rls_and_policies.sql` (aplica Row Level Security).
   - `supabase/seed.sql` (inserta la semana activa y clientes iniciales).
4. En el panel de Supabase, andá a **Settings -> API** y copiá tus claves a `.env.local` (o variables de entorno en Vercel):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
   ```

---

## ☁️ Despliegue en Vercel

1. Subí el repositorio a GitHub o GitLab.
2. Ingresá a [vercel.com](https://vercel.com) y hacé clic en **Add New -> Project**.
3. Importá el repositorio.
4. En la sección **Environment Variables**, agregá:
   - `ADMIN_ACCESS_CODE`
   - `SESSION_SECRET`
   - `ACCESS_CODE_SALT`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Hacé clic en **Deploy**. ¡Listo para producción!

#   v i a n d a s - p r o t o t y p e  
 