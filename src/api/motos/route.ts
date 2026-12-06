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

    const body = await req.json();

    const required = [
      'brand',
      'model',
      'year',
      'plateNumber',
      'identificationNumber',
      'price',
      'mileage',
      'description',
      'images',
      'municipality',
    ];
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || body[field] === '') {
        return NextResponse.json(
          { ok: false, error: `El campo "${field}" es obligatorio` },
          { status: 400 }
        );
      }
    }
    if (!Array.isArray(body.images) || body.images.length < 1) {
      return NextResponse.json(
        { ok: false, error: 'Debes subir al menos 1 foto' },
        { status: 400 }
      );
    }
    if (body.images.length > 8) {
      return NextResponse.json({ ok: false, error: 'Máximo 8 fotos' }, { status: 400 });
    }

    await dbConnect();

    const moto = await Moto.create({
      sellerId: session.userId,
      brand: body.brand,
      model: body.model,
      year: Number(body.year),
      plateNumber: String(body.plateNumber).toUpperCase(),
      identificationNumber: String(body.identificationNumber).toUpperCase(),
      price: Number(body.price),
      mileage: Number(body.mileage),
      engineCc: Number(body.engineCc) || 150,
      features: Array.isArray(body.features) ? body.features : [],
      description: body.description,
      images: body.images,
      municipality: body.municipality,
      saleStatus: 'available',
      soldAt: null,
      verification: {
        isVerified: false,
        badge: null,
        lastVerificationRecordId: null,
        workshopId: null,
        mechanicId: null,
        verifiedAt: null,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        moto: {
          _id: moto._id.toString(),
          brand: moto.brand,
          model: moto.model,
          year: moto.year,
          price: moto.price,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      const mensaje =
        field === 'identificationNumber'
          ? 'Este número de serie (NIV) ya está registrado en otra moto'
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
      { ok: false, error: 'Error al publicar la moto' },
      { status: 500 }
    );
  }
}