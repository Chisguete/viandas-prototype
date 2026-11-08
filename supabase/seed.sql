-- ----------------------------------------------------
-- SEED DATA PARA SUPABASE: SISTEMA DE VIANDAS
-- ----------------------------------------------------

-- Insertar Clientes Iniciales con hashes correspondientes
-- Salt usado por defecto: viandas_app_secure_salt_2026
-- Hashes precalculados con HMAC-SHA256:
-- RAMIRO123 -> ramiro123
-- LIDIA -> lidia
-- SONIA -> sonia
-- GONZALO -> gonzalo
-- ERNESTO -> ernesto
-- VALERIA -> valeria
-- CLAUDIA -> claudia
-- GABRIEL103 -> gabriel103

INSERT INTO public.clients (id, name, access_code_hash, access_code_hint, general_preferences, internal_notes, active)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Valentín Ramiro', '92116086395b00244795b5fe16dbb454ea9a9f237bb9201f92e666c8be25cefe', 'RAM***', 'Sin sal agregada, prefiere porción abundante', 'Cliente frecuente. Retira al mediodía.', true),
  ('c1000000-0000-0000-0000-000000000002', 'Lidia', '8b365b2f814b7e80c653304a081519782ad7bb14aa431c9e830e071ff1523c91', 'LID***', 'Sin sal estricto (hipertensión)', 'Entrega en domicilio.', true),
  ('c1000000-0000-0000-0000-000000000003', 'Sonia', '34f07328bf3880bb6e7d69288d689b78297b81467498c48a7863cbfa7b7fe984', 'SON***', 'Sin lechuga en ensaladas', 'Oficina 3er piso.', true),
  ('c1000000-0000-0000-0000-000000000004', 'Gonzalo', '0929285090623a31fe4ffbfa98e4d3db9c6d31b269be4db6a978d53862660098', 'GON***', 'Sin queso en ningún plato', 'Intolerancia láctea.', true),
  ('c1000000-0000-0000-0000-000000000005', 'Ernesto', 'd102e3b97b0a85fd193987be7aa61a6b47c0b2f4f22e70e932cfad14ff211d0d', 'ERN***', 'Sin restricciones especiales', 'Pide viandas dobles algunos días.', true),
  ('c1000000-0000-0000-0000-000000000006', 'Valeria G.', '4ee732c58e7eb8f1ef9296da5e43a9d9e527d7f1d46b7ba5f51f496739bc47c1', 'VAL***', 'Plan nutricional estricto con macros', 'Envío personalizado con sábado incluido.', true),
  ('c1000000-0000-0000-0000-000000000007', 'Claudia Diabet', 'd7ea3b7173b22cf53c306e00b65f0426bb9ff3d85429a1b1b4528189e4c19ef6', 'CLA***', 'Menú diabético (sin azúcar, harinas integrales)', 'Consultar antes de enviar postres.', true),
  ('c1000000-0000-0000-0000-000000000008', 'Gabriel 103', '76997d9da907f9f234734ea07358e24cbb3825852f866c1410114a8aa5a20120', 'GAB***', 'Normal', 'Depto 103 timbre B.', true)
ON CONFLICT (id) DO NOTHING;

-- Insertar Semana Actual Activa
INSERT INTO public.weeks (id, start_date, end_date, status, orders_open_at)
VALUES (
  'w1000000-0000-0000-0000-000000000001',
  '2026-11-09',
  '2026-11-13',
  'orders_open',
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- Días de la semana
INSERT INTO public.days (id, week_id, date, day_name, display_order)
VALUES
  ('d1000000-0000-0000-0000-000000000001', 'w1000000-0000-0000-0000-000000000001', '2026-11-09', 'Lunes', 0),
  ('d1000000-0000-0000-0000-000000000002', 'w1000000-0000-0000-0000-000000000001', '2026-11-10', 'Martes', 1),
  ('d1000000-0000-0000-0000-000000000003', 'w1000000-0000-0000-0000-000000000001', '2026-11-11', 'Miércoles', 2),
  ('d1000000-0000-0000-0000-000000000004', 'w1000000-0000-0000-0000-000000000001', '2026-11-12', 'Jueves', 3),
  ('d1000000-0000-0000-0000-000000000005', 'w1000000-0000-0000-0000-000000000001', '2026-11-13', 'Viernes', 4)
ON CONFLICT (id) DO NOTHING;

-- Platos LUNES
INSERT INTO public.meals (id, day_id, name, description, category, display_order, active)
VALUES
  ('m1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'Ensalada de Mar', 'Lechuga, arroz común, merluza rebozada en avena, cherry, huevo y queso', 'main', 0, true),
  ('m1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000001', 'Bombas de Papa rellenas con Queso', 'Acompañadas de ensalada fresca de lechuga y tomate', 'main', 1, true),
  ('m1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000001', 'Ensalada Light', 'Crutones integrales, merluza en lascas, lechuga, rúcula, cherry y queso magro', 'main', 2, true),
  ('m1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000001', 'Bombas de Brócoli y Pollo', 'Rebozadas en avena con guarnición de ensalada mixta', 'main', 3, true),
  ('m1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000001', 'Ensalada César Especial', 'Hojas verdes seleccionadas, pollo dorado, aderezo casero y queso en hebras', 'optional', 0, true),
  ('m1000000-0000-0000-0000-000000000006', 'd1000000-0000-0000-0000-000000000001', 'Pollo a la Plancha con Huevos Duros', 'Pechuga grillada y ensalada a elección', 'optional', 1, true),
  ('m1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000001', 'Filet de Merluza al Horno con Verduras', 'Pescado fresco con colchón de vegetales asados', 'optional', 2, true)
ON CONFLICT (id) DO NOTHING;

-- Platos MARTES
INSERT INTO public.meals (id, day_id, name, description, category, display_order, active)
VALUES
  ('m1000000-0000-0000-0000-000000000011', 'd1000000-0000-0000-0000-000000000002', 'Torrejas de Arroz con Ensalada de Tomate', 'Torrejitas doradas crocantes con guarnición fresca', 'main', 0, true),
  ('m1000000-0000-0000-0000-000000000012', 'd1000000-0000-0000-0000-000000000002', 'Tarta Caprese', 'Tomate, queso mozzarella, albahaca fresca, huevo y olivas negras', 'main', 1, true),
  ('m1000000-0000-0000-0000-000000000013', 'd1000000-0000-0000-0000-000000000002', 'Croquetas de Zanahoria y Acelga', 'Horneadas, acompañadas con ensalada fresca', 'main', 2, true),
  ('m1000000-0000-0000-0000-000000000014', 'd1000000-0000-0000-0000-000000000002', 'Soufflé Tricolor', 'Capas suaves de zanahoria, acelga y zapallo', 'main', 3, true),
  ('m1000000-0000-0000-0000-000000000015', 'd1000000-0000-0000-0000-000000000002', 'Milanesa de Carne al Horno con Ensalada', 'Carne tierna horneada sin fritura', 'optional', 0, true),
  ('m1000000-0000-0000-0000-000000000016', 'd1000000-0000-0000-0000-000000000002', 'Medallón de Carne con Puré de Zapallo', 'Opción liviana y nutritiva', 'optional', 1, true),
  ('m1000000-0000-0000-0000-000000000017', 'd1000000-0000-0000-0000-000000000002', 'Tarta de Jamón y Queso Casera', 'Masa suave con generoso relleno', 'optional', 2, true)
ON CONFLICT (id) DO NOTHING;

-- Platos MIÉRCOLES
INSERT INTO public.meals (id, day_id, name, description, category, display_order, active)
VALUES
  ('m1000000-0000-0000-0000-000000000021', 'd1000000-0000-0000-0000-000000000003', 'Tarta de Empanada Criolla', 'Con azúcar negra gratinada y ensalada fresca', 'main', 0, true),
  ('m1000000-0000-0000-0000-000000000022', 'd1000000-0000-0000-0000-000000000003', 'Zapallitos Rellenos de Arroz y Carne', 'Gratinados con queso suave', 'main', 1, true),
  ('m1000000-0000-0000-0000-000000000023', 'd1000000-0000-0000-0000-000000000003', 'Canelones Integrales de Pollo y Espinaca', 'Con salsa de tomate natural y queso gratinado', 'main', 2, true),
  ('m1000000-0000-0000-0000-000000000024', 'd1000000-0000-0000-0000-000000000003', 'Zapallitos Rellenos de Carne y Acelga', 'Con cebolla y huevo, sin arroz', 'main', 3, true),
  ('m1000000-0000-0000-0000-000000000025', 'd1000000-0000-0000-0000-000000000003', 'Empanadas Árabes al Horno (3 un.)', 'Carne picada al limón con masa crocante', 'optional', 0, true),
  ('m1000000-0000-0000-0000-000000000026', 'd1000000-0000-0000-0000-000000000003', 'Omelette con Ensalada', 'Clásico de jamón y queso o verduras', 'optional', 1, true),
  ('m1000000-0000-0000-0000-000000000027', 'd1000000-0000-0000-0000-000000000003', 'Fajitas de Pollo con Vegetales', 'Tiras de pollo salteadas con morrón y cebolla', 'optional', 2, true)
ON CONFLICT (id) DO NOTHING;

-- Platos JUEVES
INSERT INTO public.meals (id, day_id, name, description, category, display_order, active)
VALUES
  ('m1000000-0000-0000-0000-000000000031', 'd1000000-0000-0000-0000-000000000004', 'Merluza a la Crema de Puerros', 'Acompañada de papas noisette doradas', 'main', 0, true),
  ('m1000000-0000-0000-0000-000000000032', 'd1000000-0000-0000-0000-000000000004', 'Merluza a la Mediterránea', 'Con cherrys, aceitunas, ajo y albahaca, acompañada de arroz integral', 'main', 1, true),
  ('m1000000-0000-0000-0000-000000000033', 'd1000000-0000-0000-0000-000000000004', 'Tallarines Integrales al Wok', 'Con brócoli, zanahoria, zucchini, cebolla y trozos de pollo', 'main', 2, true),
  ('m1000000-0000-0000-0000-000000000034', 'd1000000-0000-0000-0000-000000000004', 'Costeletas con Ensalada Mixta', 'Costeletas tiernas a la plancha', 'main', 3, true),
  ('m1000000-0000-0000-0000-000000000035', 'd1000000-0000-0000-0000-000000000004', 'Sorrentinos Caseros con Salsa a Elección', 'Relleno a elección (caprese / jamón y queso) con salsa crema, roja o mixta', 'optional', 0, true),
  ('m1000000-0000-0000-0000-000000000036', 'd1000000-0000-0000-0000-000000000004', 'Medallón de Carne con Verduras al Vapor', 'Menú ligero bajo en calorías', 'optional', 1, true),
  ('m1000000-0000-0000-0000-000000000037', 'd1000000-0000-0000-0000-000000000004', 'Milanesa de Soja con Arroz Cremoso', 'Opción 100% vegetariana', 'optional', 2, true)
ON CONFLICT (id) DO NOTHING;

-- Platos VIERNES
INSERT INTO public.meals (id, day_id, name, description, category, display_order, active)
VALUES
  ('m1000000-0000-0000-0000-000000000041', 'd1000000-0000-0000-0000-000000000005', 'Barroluco de Carne con Fritas', 'Clásico sándwich caliente de carne con queso fundido y papas', 'main', 0, true),
  ('m1000000-0000-0000-0000-000000000042', 'd1000000-0000-0000-0000-000000000005', 'Matambre de Cerdo a la Pizza', 'Con salsa, queso y puré de papas cremoso', 'main', 1, true),
  ('m1000000-0000-0000-0000-000000000043', 'd1000000-0000-0000-0000-000000000005', 'Hamburguesa de Lentejas a la Napo', 'Tomate y queso con ensalada de repollo morado, zanahoria y manzana verde', 'main', 2, true),
  ('m1000000-0000-0000-0000-000000000044', 'd1000000-0000-0000-0000-000000000005', 'Matambre de Cerdo al Limón con Calabaza Asada', 'Cocido al horno bien tierno', 'main', 3, true),
  ('m1000000-0000-0000-0000-000000000045', 'd1000000-0000-0000-0000-000000000005', 'Tarta de Zapallitos con Huevo y Queso', 'Porción individual con masa casera', 'optional', 0, true),
  ('m1000000-0000-0000-0000-000000000046', 'd1000000-0000-0000-0000-000000000005', 'Bife de Carne a la Plancha con Guarnición', 'Acompañado de papas al horno o ensalada', 'optional', 1, true),
  ('m1000000-0000-0000-0000-000000000047', 'd1000000-0000-0000-0000-000000000005', 'Empanadas de Jamón y Queso / Criollas', 'Porción de 3 empanadas al horno', 'optional', 2, true)
ON CONFLICT (id) DO NOTHING;

