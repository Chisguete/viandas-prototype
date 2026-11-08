-- ----------------------------------------------------
-- RLS (ROW LEVEL SECURITY) Y POLÍTICAS DE ACCESO
-- ----------------------------------------------------

-- Activar RLS en todas las tablas
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- 1. Semanas, días y platos:
-- Los clientes pueden leer semanas si están 'published', 'orders_open' u 'orders_closed'
CREATE POLICY "Public Read Published Weeks" ON public.weeks
    FOR SELECT USING (status IN ('published', 'orders_open', 'orders_closed', 'archived'));

CREATE POLICY "Public Read Days of Visible Weeks" ON public.days
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.weeks w
            WHERE w.id = days.week_id AND w.status IN ('published', 'orders_open', 'orders_closed', 'archived')
        )
    );

CREATE POLICY "Public Read Active Meals" ON public.meals
    FOR SELECT USING (
        active = true AND EXISTS (
            SELECT 1 FROM public.days d
            JOIN public.weeks w ON w.id = d.week_id
            WHERE d.id = meals.day_id AND w.status IN ('published', 'orders_open', 'orders_closed', 'archived')
        )
    );

-- 2. El Service Role de Supabase (utilizado por Server Actions y servicios del backend)
-- tiene acceso total bypass vía RLS por defecto en PostgreSQL/Supabase.
-- Para accesos directos desde cliente autenticado o anónimo, todo lo demás queda restringido.

-- Política estricta por defecto: denegar inserciones/modificaciones anónimas no autorizadas
CREATE POLICY "Deny direct public changes on clients" ON public.clients FOR ALL USING (false);
CREATE POLICY "Deny direct public changes on orders" ON public.orders FOR ALL USING (false);
CREATE POLICY "Deny direct public changes on order_items" ON public.order_items FOR ALL USING (false);
CREATE POLICY "Deny direct public changes on audit_logs" ON public.audit_logs FOR ALL USING (false);
CREATE POLICY "Deny direct public changes on system_settings" ON public.system_settings FOR ALL USING (false);

