// src/app/api/verificaciones/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { Workshop } from '@/models/Workshop';
import { VerificationRecord } from '@/models/VerificationRecord';
import { getSessionFromCookies } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session || session.role !== 'mechanic') {
      return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
    }

    if (!session.workshopId) {
      return NextResponse.json({ ok: false, error: 'No estas asignado a ningun taller' }, { status: 400 });
    }

    const body = await req.json();
    const { motoId, decision, inspectionForm, rejectionReason } = body;

    if (!motoId || !decision || !inspectionForm?.observations) {
      return NextResponse.json({ ok: false, error: 'Datos incompletos' }, { status: 400 });
    }

    if (decision === 'rejected' && !rejectionReason) {
      return NextResponse.json({ ok: false, error: 'Debes indicar el motivo del rechazo' }, { status: 400 });
    }

    await dbConnect();

    const [moto, mechanic, workshop] = await Promise.all([
      Moto.findById(motoId).select('+plateNumber +identificationNumber'),
      User.findById(session.userId).lean(),
      Workshop.findById(session.workshopId).lean(),
    ]);

    if (!moto) {
      return NextResponse.json({ ok: false, error: 'Moto no encontrada' }, { status: 404 });
    }
    if (!mechanic || !workshop) {
      return NextResponse.json({ ok: false, error: 'Mecanico o taller no encontrado' }, { status: 404 });
    }

    const record = await VerificationRecord.create({
      motorcycleId: moto._id,
      sellerId: moto.sellerId,
      workshopId: workshop._id,
      mechanicId: mechanic._id,
      previousRecordId: moto.verification?.lastVerificationRecordId ?? null,
      plateNumberSnapshot: moto.plateNumber,
      identificationNumberSnapshot: moto.identificationNumber,
      workshopNameSnapshot: workshop.name,
      mechanicNameSnapshot: `${mechanic.firstName} ${mechanic.lastName}`,
      brandSnapshot: moto.brand,
      modelSnapshot: moto.model,
      yearSnapshot: moto.year,
      municipality: moto.municipality,
      status: decision,
      rejectionReason: decision === 'rejected' ? rejectionReason : null,
      inspectionForm: {
        goodCondition: Boolean(inspectionForm.goodCondition),
        engineOk: Boolean(inspectionForm.engineOk),
        brakesOk: Boolean(inspectionForm.brakesOk),
        tiresOk: Boolean(inspectionForm.tiresOk),
        lightsAndElectricalOk: Boolean(inspectionForm.lightsAndElectricalOk),
        observations: String(inspectionForm.observations).trim(),
      },
      inspectionPhotos: [],
      requestedAt: new Date(),
    });

    if (decision === 'approved') {
      await Moto.findByIdAndUpdate(moto._id, {
        $set: {
          'verification.isVerified': true,
          'verification.badge': 'VERIFICADA_TALLER',
          'verification.lastVerificationRecordId': record._id,
          'verification.workshopId': workshop._id,
          'verification.mechanicId': mechanic._id,
          'verification.verifiedAt': record.verifiedAt,
        },
      });
    }

    return NextResponse.json(
      { ok: true, recordId: record._id.toString(), status: decision },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json({ ok: false, error: first?.message ?? 'Datos invalidos' }, { status: 400 });
    }
    console.error('[verificaciones.POST]', error);
    return NextResponse.json({ ok: false, error: 'Error al procesar la verificacion' }, { status: 500 });
  }
}