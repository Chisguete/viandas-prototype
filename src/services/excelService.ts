import ExcelJS from 'exceljs';
import { dbGetWeekWithDetails, dbGetWeekSummaryStats, dbGetDayMealTally } from '@/lib/dataStore';
import { formatShortDate, formatWeekRange } from '@/lib/utils';

export async function generateWeekExcelReport(weekId: string): Promise<Buffer> {
  const week = await dbGetWeekWithDetails(weekId);
  if (!week) throw new Error('Semana no encontrada');

  const summary = await dbGetWeekSummaryStats(weekId);
  const dayTallies = await dbGetDayMealTally(weekId);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Sistema de Viandas';
  workbook.lastModifiedBy = 'Administración de Viandas';
  workbook.created = new Date();
  workbook.modified = new Date();

  // Colores de la paleta
  const COLOR_HEADER_BG = 'FFE06D53'; // Terracota cálido
  const COLOR_HEADER_TEXT = 'FFFFFFFF';
  const COLOR_SUBHEADER_BG = 'FFF3EFEA'; // Beige suave
  const COLOR_ACCENT = 'FFFCE7D2';

  // --------------------------------------------------------------------------
  // HOJA 1: RESUMEN POR DÍA Y PLATO (COCINA & PREPARACIÓN)
  // --------------------------------------------------------------------------
  const sheet1 = workbook.addWorksheet('Resumen por Día y Plato', {
    pageSetup: { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  // Título principal
  sheet1.mergeCells('A1:E1');
  const title1 = sheet1.getCell('A1');
  title1.value = `PLANILLA DE PRODUCCIÓN SEMANAL — ${formatWeekRange(week.start_date, week.end_date)}`;
  title1.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FF1C1917' } };
  title1.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet1.getRow(1).height = 32;

  // Subtítulo con métricas
  sheet1.mergeCells('A2:E2');
  const sub1 = sheet1.getCell('A2');
  sub1.value = `Pedidos confirmados: ${summary.respondedCount} de ${summary.totalClients} clientes habilitados (${summary.completionPercentage}%)`;
  sub1.font = { name: 'Calibri', size: 11, italic: true, color: { argb: 'FF57534E' } };
  sub1.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet1.getRow(2).height = 20;

  let currentRow = 4;

  for (const day of dayTallies) {
    // Encabezado del Día
    sheet1.mergeCells(`A${currentRow}:E${currentRow}`);
    const dayCell = sheet1.getCell(`A${currentRow}`);
    dayCell.value = `📅 ${day.dayName.toUpperCase()} — ${formatShortDate(day.date)}`;
    dayCell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: COLOR_HEADER_TEXT } };
    dayCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: COLOR_HEADER_BG },
    };
    dayCell.alignment = { vertical: 'middle', indent: 1 };
    sheet1.getRow(currentRow).height = 26;
    currentRow++;

    // Encabezados de columnas
    const colHeaders = ['Tipo', 'Plato', 'Cantidad', 'Clientes y Modificaciones', ''];
    sheet1.getRow(currentRow).values = ['Tipo', 'Plato', 'Cantidad', 'Clientes y Modificaciones'];
    sheet1.getRow(currentRow).font = { bold: true, size: 11 };
    sheet1.getRow(currentRow).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: COLOR_SUBHEADER_BG },
    };
    sheet1.getRow(currentRow).height = 22;
    currentRow++;

    // Filas de platos
    let dayTotal = 0;
    for (const meal of day.meals) {
      dayTotal += meal.totalQuantity;

      const clientsDetail = meal.clients.length > 0
        ? meal.clients
            .map((c) => {
              const qtyStr = c.quantity > 1 ? ` (x${c.quantity})` : '';
              const notesStr = c.comments ? ` [💬 ${c.comments}]` : '';
              return `• ${c.clientName}${qtyStr}${notesStr}`;
            })
            .join('\n')
        : '— Sin pedidos —';

      const row = sheet1.getRow(currentRow);
      row.values = [
        meal.category === 'main' ? 'Principal' : 'Opcional',
        meal.mealName,
        meal.totalQuantity,
        clientsDetail,
      ];

      row.font = { name: 'Calibri', size: 11 };
      row.alignment = { vertical: 'top', wrapText: true };
      row.getCell(3).alignment = { vertical: 'top', horizontal: 'center' };
      row.getCell(3).font = { bold: true };

      // Bordes
      ['A', 'B', 'C', 'D'].forEach((col) => {
        row.getCell(col).border = {
          top: { style: 'thin', color: { argb: 'FFE7E5E4' } },
          bottom: { style: 'thin', color: { argb: 'FFE7E5E4' } },
          left: { style: 'thin', color: { argb: 'FFE7E5E4' } },
          right: { style: 'thin', color: { argb: 'FFE7E5E4' } },
        };
      });

      currentRow++;
    }

    // Fila total del día
    const totalRow = sheet1.getRow(currentRow);
    totalRow.values = ['', `TOTAL ${day.dayName.toUpperCase()}`, dayTotal, ''];
    totalRow.font = { bold: true, size: 11 };
    totalRow.getCell(2).alignment = { horizontal: 'right' };
    totalRow.getCell(3).alignment = { horizontal: 'center' };
    totalRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_ACCENT } };
    totalRow.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_ACCENT } };
    currentRow += 2; // Espacio antes del siguiente día
  }

  // Ancho de columnas Hoja 1
  sheet1.getColumn(1).width = 14;
  sheet1.getColumn(2).width = 38;
  sheet1.getColumn(3).width = 12;
  sheet1.getColumn(4).width = 65;

  // --------------------------------------------------------------------------
  // HOJA 2: DETALLE POR CLIENTE (DESPACHO Y CONTROL)
  // --------------------------------------------------------------------------
  const sheet2 = workbook.addWorksheet('Detalle por Cliente', {
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  sheet2.mergeCells('A1:H1');
  const title2 = sheet2.getCell('A1');
  title2.value = `PLANILLA DE DESPACHO Y CLIENTES — SEMANA ${formatWeekRange(week.start_date, week.end_date)}`;
  title2.font = { name: 'Calibri', size: 15, bold: true };
  title2.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet2.getRow(1).height = 30;

  // Encabezados con los días dinámicos
  const dayNames = week.days.map((d) => d.day_name);
  const headerRow = sheet2.getRow(3);
  headerRow.values = [
    'Cliente',
    'Preferencias Generales',
    ...dayNames,
    'Total Viandas',
  ];
  headerRow.font = { bold: true, color: { argb: COLOR_HEADER_TEXT } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLOR_HEADER_BG },
  };
  headerRow.height = 24;

  let rowIdx = 4;
  for (const client of summary.clientsResponded) {
    const cRow = sheet2.getRow(rowIdx);
    const daySelections: string[] = [];
    let clientTotal = 0;

    for (const day of week.days) {
      const item = client.order?.items.find((i) => i.day_id === day.id);
      if (item && item.meal) {
        const qtyStr = item.quantity > 1 ? ` (x${item.quantity})` : '';
        const comStr = item.comments ? `\n💬 ${item.comments}` : '';
        daySelections.push(`${item.meal.name}${qtyStr}${comStr}`);
        clientTotal += item.quantity;
      } else {
        daySelections.push('—');
      }
    }

    cRow.values = [
      client.name,
      client.general_preferences || '—',
      ...daySelections,
      clientTotal,
    ];

    cRow.alignment = { vertical: 'top', wrapText: true };
    cRow.font = { name: 'Calibri', size: 11 };
    cRow.getCell(dayNames.length + 3).alignment = { vertical: 'top', horizontal: 'center' };
    cRow.getCell(dayNames.length + 3).font = { bold: true };

    // Bordes y alternancia de color
    const isEven = rowIdx % 2 === 0;
    for (let c = 1; c <= dayNames.length + 3; c++) {
      const cell = cRow.getCell(c);
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE7E5E4' } },
        bottom: { style: 'thin', color: { argb: 'FFE7E5E4' } },
        left: { style: 'thin', color: { argb: 'FFE7E5E4' } },
        right: { style: 'thin', color: { argb: 'FFE7E5E4' } },
      };
      if (isEven) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAFAF9' } };
      }
    }

    rowIdx++;
  }

  // Clientes pendientes al final de la hoja 2
  if (summary.clientsPending.length > 0) {
    rowIdx++;
    sheet2.mergeCells(`A${rowIdx}:H${rowIdx}`);
    const pendTitle = sheet2.getCell(`A${rowIdx}`);
    pendTitle.value = `⚠️ CLIENTES PENDIENTES DE RESPUESTA (${summary.clientsPending.length})`;
    pendTitle.font = { bold: true, color: { argb: 'FFB91C1C' } };
    rowIdx++;

    for (const pending of summary.clientsPending) {
      const pRow = sheet2.getRow(rowIdx);
      pRow.values = [pending.name, pending.general_preferences || '—', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 0];
      pRow.font = { italic: true, color: { argb: 'FF78716C' } };
      rowIdx++;
    }
  }

  // Anchos Hoja 2
  sheet2.getColumn(1).width = 24; // Cliente
  sheet2.getColumn(2).width = 26; // Prefs
  for (let i = 0; i < dayNames.length; i++) {
    sheet2.getColumn(3 + i).width = 28;
  }
  sheet2.getColumn(dayNames.length + 3).width = 14; // Total

  // --------------------------------------------------------------------------
  // HOJA 3: RESUMEN GENERAL SEMANAL (MATRIZ)
  // --------------------------------------------------------------------------
  const sheet3 = workbook.addWorksheet('Resumen General Semanal');
  sheet3.mergeCells('A1:D1');
  const title3 = sheet3.getCell('A1');
  title3.value = `CONSOLIDADO GENERAL DE VIANDAS POR DÍA`;
  title3.font = { name: 'Calibri', size: 14, bold: true };
  sheet3.getRow(1).height = 28;

  const h3 = sheet3.getRow(3);
  h3.values = ['Día', 'Plato', 'Tipo', 'Cantidad Total'];
  h3.font = { bold: true, color: { argb: COLOR_HEADER_TEXT } };
  h3.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_HEADER_BG } };

  let r3 = 4;
  let granTotal = 0;
  for (const day of dayTallies) {
    for (const meal of day.meals) {
      if (meal.totalQuantity > 0) {
        granTotal += meal.totalQuantity;
        const row = sheet3.getRow(r3);
        row.values = [day.dayName, meal.mealName, meal.category === 'main' ? 'Principal' : 'Opcional', meal.totalQuantity];
        row.getCell(4).alignment = { horizontal: 'center' };
        row.getCell(4).font = { bold: true };
        r3++;
      }
    }
  }

  const granTotalRow = sheet3.getRow(r3);
  granTotalRow.values = ['', 'GRAN TOTAL DE VIANDAS SEMANALES', '', granTotal];
  granTotalRow.font = { bold: true, size: 12 };
  granTotalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_ACCENT } };

  sheet3.getColumn(1).width = 18;
  sheet3.getColumn(2).width = 42;
  sheet3.getColumn(3).width = 16;
  sheet3.getColumn(4).width = 16;

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

