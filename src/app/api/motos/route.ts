// src/app/api/motos/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { getSessionFromCookies } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ ok: false, error: 'No autenticado' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();

    const moto = await Moto.create({
      ...body,
      sellerId: session.userId,
      saleStatus: body.saleStatus ?? 'available',
      plateNumber: body.plateNumber ? String(body.plateNumber).toUpperCase() : undefined,
      identificationNumber: body.identificationNumber
        ? String(body.identificationNumber).toUpperCase()
        : undefined,
    });

    return NextResponse.json(
      { ok: true, id: moto._id.toString(), moto: { _id: moto._id.toString() } },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      const mensaje =
        field === 'identificationNumber'
          ? 'Este NIV ya está registrado en otra moto'
          : 'Ese valor ya existe';
      return NextResponse.json({ ok: false, error: mensaje }, { status: 409 });
    }
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json(
        { ok: false, error: first?.message ?? 'Datos inválidos' },
        { status: 400 }
      );
    }
    console.error('[motos.POST]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al crear la moto' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await dbConnect();
    const motos = await Moto.find({ saleStatus: 'available' })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ ok: true, motos });
  } catch (error) {
    console.error('[motos.GET]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al listar motos' },
      { status: 500 }
    );
  }
}