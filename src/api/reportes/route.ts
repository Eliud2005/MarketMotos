// src/app/api/reportes/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Report } from '@/models/Report';
import { Moto } from '@/models/Moto';
import { getSessionFromCookies } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { ok: false, error: 'Debes iniciar sesión para enviar' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      motoId,
      category,
      suggestionType,
      reason,
      description,
      municipality,
      isSuggestion,
    } = body;

    if (!category || !reason || !description) {
      return NextResponse.json(
        { ok: false, error: 'Faltan campos obligatorios' },
        { status: 400 }
      );
    }

    if (String(reason).trim().length < 5) {
      return NextResponse.json(
        { ok: false, error: 'El resumen es demasiado corto' },
        { status: 400 }
      );
    }

    const minDesc = isSuggestion ? 15 : 30;
    if (String(description).trim().length < minDesc) {
      return NextResponse.json(
        {
          ok: false,
          error: `La descripción debe tener al menos ${minDesc} caracteres`,
        },
        { status: 400 }
      );
    }

    const validCategories = [
      'mechanical_issue',
      'verification_fraud',
      'misrepresentation',
      'no_show',
      'harassment',
      'other',
    ];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { ok: false, error: 'Categoría inválida' },
        { status: 400 }
      );
    }

    await dbConnect();

    let moto = null;
    if (motoId) {
      try {
        moto = await Moto.findById(motoId).lean();
      } catch {
        return NextResponse.json(
          { ok: false, error: 'ID de moto inválido' },
          { status: 400 }
        );
      }
      if (!moto) {
        return NextResponse.json(
          { ok: false, error: 'Moto no encontrada' },
          { status: 404 }
        );
      }
    }

    // Prioridad: sugerencias son siempre 'low', reportes dependen de categoría
    const priority = isSuggestion
      ? 'low'
      : category === 'verification_fraud' || category === 'harassment'
        ? 'high'
        : 'normal';

    // Si es sugerencia, guardamos el tipo real en adminResolutionNotes
    // (no hay campo dedicado, así lo preservamos para el admin)
    const notesForSuggestion = isSuggestion && suggestionType
      ? `[Sugerencia: ${suggestionType}]`
      : null;

    const report = await Report.create({
      motorcycleId: moto?._id ?? null,
      verificationRecordId: null,
      reportedByUserId: session.userId,
      reportedUserId: moto?.sellerId ?? null,
      workshopId: null,
      mechanicId: null,
      municipality: String(municipality).trim() || 'No especificado',
      category,
      reason: String(reason).trim(),
      description: String(description).trim(),
      evidencePhotos: [],
      status: 'open',
      priority,
      resolvedByAdminId: null,
      adminResolutionNotes: notesForSuggestion,
      resolvedAt: null,
    });

    return NextResponse.json(
      { ok: true, reportId: report._id.toString(), isSuggestion },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Ya enviaste un reporte similar recientemente',
        },
        { status: 409 }
      );
    }
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json(
        { ok: false, error: first?.message ?? 'Datos inválidos' },
        { status: 400 }
      );
    }
    console.error('[reportes.POST]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al crear el reporte' },
      { status: 500 }
    );
  }
}