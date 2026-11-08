import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/session';
import { generateWeekExcelReport } from '@/services/excelService';
import { dbGetActiveWeek, dbGetWeekWithDetails } from '@/lib/dataStore';

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return new NextResponse('No autorizado. Debés iniciar sesión como administrador.', {
        status: 401,
      });
    }

    const searchParams = request.nextUrl.searchParams;
    let weekId = searchParams.get('weekId');

    if (!weekId) {
      const activeWeek = await dbGetActiveWeek();
      if (!activeWeek) {
        return new NextResponse('No hay semanas disponibles para exportar.', { status: 404 });
      }
      weekId = activeWeek.id;
    }

    const week = await dbGetWeekWithDetails(weekId);
    if (!week) {
      return new NextResponse('Semana no encontrada.', { status: 404 });
    }

    const excelBuffer = await generateWeekExcelReport(weekId);
    const filename = `Pedidos_Viandas_${week.start_date}_al_${week.end_date}.xlsx`;

    return new NextResponse(new Uint8Array(excelBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error: any) {
    console.error('Error al exportar pedidos a Excel:', error);
    return new NextResponse(`Error interno al generar archivo: ${error.message}`, { status: 500 });
  }
}
