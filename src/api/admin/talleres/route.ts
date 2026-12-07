// src/app/api/admin/talleres/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Workshop } from '@/models/Workshop';
import { getSessionFromCookies } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
      return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
    }

    const body = await req.json();

    // Admin solo puede crear en sus municipios
    if (session.role === 'admin' && !session.managedMunicipalities.includes(body.municipality)) {
      return NextResponse.json(
        { ok: false, error: 'No puedes crear talleres fuera de tus municipios' },
        { status: 403 }
      );
    }

    await dbConnect();

    const taller = await Workshop.create({
      ...body,
      addedByAdminId: session.userId,
    });

    return NextResponse.json({ ok: true, taller: { _id: taller._id.toString() } }, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json({ ok: false, error: first?.message ?? 'Datos invalidos' }, { status: 400 });
    }
    console.error('[admin.talleres.POST]', error);
    return NextResponse.json({ ok: false, error: 'Error al crear el taller' }, { status: 500 });
  }
}