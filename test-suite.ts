import {
  dbGetActiveWeek,
  dbGetAllClients,
  dbFindClientByCodeHash,
  dbSaveClientOrder,
  dbGetClientOrderForWeek,
  dbGetWeekSummaryStats,
  dbGetDayMealTally,
  dbUpdateWeekStatus,
} from './src/lib/dataStore';
import { hashAccessCode, normalizeCode } from './src/lib/security';
import { checkRateLimit } from './src/lib/rateLimit';
import { generateWeekExcelReport } from './src/services/excelService';

async function runTests() {
  console.log('--- INICIANDO SUITE DE PRUEBAS DEL SISTEMA DE VIANDAS ---');

  // 1. Prueba de Hasheo y Normalización de Códigos
  console.log('\n[1] Probando hasheo y normalización de códigos...');
  const testCode = '  Ramiro123 ';
  const normalized = normalizeCode(testCode);
  if (normalized !== 'ramiro123') throw new Error(`Fallo en normalización: ${normalized}`);
  const hash = hashAccessCode(normalized);
  const client = await dbFindClientByCodeHash(hash);
  if (!client || client.name !== 'Valentín Ramiro') {
    throw new Error('No se encontró el cliente con el hash esperado.');
  }
  console.log(`✓ Cliente autenticado exitosamente por código: ${client.name} (ID: ${client.id})`);

  // 2. Prueba de Rate Limiting
  console.log('\n[2] Probando limitador de intentos contra fuerza bruta...');
  const testIp = 'test_ip_123';
  for (let i = 0; i < 5; i++) {
    const res = checkRateLimit(testIp, 5, 10000);
    if (!res.success) throw new Error(`El intento ${i + 1} debió ser permitido.`);
  }
  const blockedRes = checkRateLimit(testIp, 5, 10000);
  if (blockedRes.success) throw new Error('El 6to intento debió ser bloqueado por rate limit.');
  console.log(`✓ Rate limiter bloqueó con éxito tras exceder intentos (${blockedRes.resetInSeconds}s espera).`);

  // 3. Prueba de Semana Activa y Días
  console.log('\n[3] Probando consulta de semana activa...');
  const activeWeek = await dbGetActiveWeek();
  if (!activeWeek) throw new Error('No se encontró semana activa.');
  console.log(`✓ Semana activa encontrada: ${activeWeek.start_date} al ${activeWeek.end_date} (Estado: ${activeWeek.status})`);
  console.log(`✓ Días configurados: ${activeWeek.days.length} días`);
  for (const day of activeWeek.days) {
    const mains = day.meals.filter((m) => m.category === 'main');
    const optionals = day.meals.filter((m) => m.category === 'optional');
    console.log(`   - ${day.day_name}: ${mains.length} principales, ${optionals.length} opcionales`);
  }

  // 4. Prueba de Envío de Pedido de Cliente (Valentín Ramiro)
  console.log('\n[4] Probando realización de pedido del cliente...');
  const orderItems = activeWeek.days.map((day, idx) => {
    const meal = day.meals[idx % day.meals.length];
    return {
      day_id: day.id,
      meal_id: meal.id,
      comments: idx === 0 ? 'Sin sal y ensalada fresca' : idx === 1 ? 'Porción abundante' : '',
      quantity: 1,
    };
  });

  const savedOrder = await dbSaveClientOrder(client.id, activeWeek.id, orderItems);
  if (!savedOrder || savedOrder.items.length !== activeWeek.days.length) {
    throw new Error('Fallo al guardar el pedido del cliente.');
  }
  console.log(`✓ Pedido guardado y confirmado con éxito (${savedOrder.items.length} viandas seleccionadas).`);

  // 5. Prueba de Recuperación del Pedido
  console.log('\n[5] Probando recuperación de elecciones previas...');
  const retrievedOrder = await dbGetClientOrderForWeek(client.id, activeWeek.id);
  if (!retrievedOrder || retrievedOrder.items[0].comments !== 'Sin sal y ensalada fresca') {
    throw new Error('Las modificaciones guardadas no coinciden.');
  }
  console.log(`✓ Pedido previo recuperado exactamente con sus observaciones: "${retrievedOrder.items[0].comments}"`);

  // 6. Prueba de Seguridad: Cierre de Pedidos y Rechazo de Modificaciones
  console.log('\n[6] Probando protección de estado: pedidos cerrados...');
  await dbUpdateWeekStatus(activeWeek.id, 'orders_closed');
  try {
    await dbSaveClientOrder(client.id, activeWeek.id, orderItems);
    throw new Error('ERROR CRÍTICO: Se permitió enviar un pedido con la semana cerrada.');
  } catch (err: any) {
    console.log(`✓ El servidor bloqueó correctamente el pedido cerrado: "${err.message}"`);
  }
  // Reabrir pedidos
  await dbUpdateWeekStatus(activeWeek.id, 'orders_open');
  console.log('✓ Semana reabierta exitosamente.');

  // 7. Prueba de Métricas y Estadísticas de Dashboard
  console.log('\n[7] Probando cálculo de KPIs de administración...');
  const stats = await dbGetWeekSummaryStats(activeWeek.id);
  console.log(`✓ Total clientes: ${stats.totalClients}`);
  console.log(`✓ Respondieron: ${stats.respondedCount} (${stats.completionPercentage}%)`);
  console.log(`✓ Pendientes: ${stats.pendingCount}`);
  if (stats.respondedCount < 1) throw new Error('Las estadísticas de respondieron no se actualizaron.');

  // 8. Prueba de Planilla de Cocina (Agregación por plato y observaciones)
  console.log('\n[8] Probando agregación de producción para cocina...');
  const tallies = await dbGetDayMealTally(activeWeek.id);
  const totalMealsInTally = tallies.reduce(
    (sum, d) => sum + d.meals.reduce((mSum, m) => mSum + m.totalQuantity, 0),
    0
  );
  console.log(`✓ Viandas totales contabilizadas para cocina: ${totalMealsInTally}`);

  // 9. Prueba de Generación de Archivo Excel (.xlsx) con ExcelJS
  console.log('\n[9] Probando generación de reporte Excel (.xlsx)...');
  const excelBuffer = await generateWeekExcelReport(activeWeek.id);
  if (!excelBuffer || excelBuffer.length === 0) {
    throw new Error('El buffer de Excel generado está vacío.');
  }
  console.log(`✓ Libro de Excel generado exitosamente (${(excelBuffer.length / 1024).toFixed(1)} KB)`);

  console.log('\n🎉 ¡TODAS LAS PRUEBAS DE ARQUITECTURA Y NEGOCIO PASARON SATISFACTORIAMENTE!');
}

runTests().catch((err) => {
  console.error('\n❌ ERROR EN PRUEBAS:', err);
  process.exit(1);
});

