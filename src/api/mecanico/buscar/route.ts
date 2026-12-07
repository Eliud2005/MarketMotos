// src/app/api/mecanico/buscar/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { User } from '@/models/User';
import { getSessionFromCookies } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session || session.role !== 'mechanic') {
      return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
    }

    const q = req.nextUrl.searchParams.get('q')?.trim().toUpperCase();
    if (!q || q.length < 5) {
      return NextResponse.json({ ok: false, error: 'Busqueda demasiado corta' }, { status: 400 });
    }

    await dbConnect();

    const moto = await Moto.findOne({
      $or: [{ plateNumber: q }, { identificationNumber: q }],
      saleStatus: { $in: ['available', 'paused'] },
    })
      .select('+plateNumber +identificationNumber')
      .lean();

    if (!moto) {
      return NextResponse.json(
        { ok: false, error: 'No se encontro ninguna moto con esa placa o NIV' },
        { status: 404 }
      );
    }

    const seller = await User.findById(moto.sellerId).select('firstName lastName').lean();

    return NextResponse.json({
      ok: true,
      moto: {
        _id: moto._id.toString(),
        brand: moto.brand,
        model: moto.model,
        year: moto.year,
        plateNumber: moto.plateNumber,
        identificationNumber: moto.identificationNumber,
        sellerName: seller ? `${seller.firstName} ${seller.lastName}` : 'Desconocido',
        municipality: moto.municipality,
        isVerified: moto.verification?.isVerified ?? false,
      },
    });
  } catch (error) {
    console.error('[mecanico.buscar]', error);
    return NextResponse.json({ ok: false, error: 'Error al buscar la moto' }, { status: 500 });
  }
}