// src/app/api/admin/talleres/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Workshop } from '@/models/Workshop';
import { getSessionFromCookies } from '@/lib/auth';

async function authorize(id: string, session: any) {
  await dbConnect();
  let taller;
  try {
    taller = await Workshop.findById(id);
  } catch {
    return { error: 'ID invalido', status: 400 } as const;
  }
  if (!taller) return { error: 'Taller no encontrado', status: 404 } as const;
  if (session.role === 'admin' && !session.managedMunicipalities.includes(taller.municipality)) {
    return { error: 'No autorizado para este taller', status: 403 } as const;
  }
  return { taller } as const;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionFromCookies();
    if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
      return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const auth = await authorize(id, session);
    if ('error' in auth) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
    const { taller } = auth;

    const body = await req.json();

    // Admin solo puede mover taller dentro de sus municipios
    if (body.municipality && session.role === 'admin' && !session.managedMunicipalities.includes(body.municipality)) {
      return NextResponse.json({ ok: false, error: 'No puedes mover el taller a otro municipio' }, { status: 403 });
    }

    const fields = ['name', 'municipality', 'address', 'phone', 'whatsapp', 'location', 'services', 'horario', 'isVerified', 'isActive'] as const;
    for (const key of fields) {
      if (body[key] !== undefined) (taller as any)[key] = body[key];
    }

    await taller.save();
    return NextResponse.json({ ok: true, taller: { _id: taller._id.toString() } });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json({ ok: false, error: first?.message ?? 'Datos invalidos' }, { status: 400 });
    }
    console.error('[admin.talleres.PATCH]', error);
    return NextResponse.json({ ok: false, error: 'Error al actualizar' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionFromCookies();
    if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
      return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const auth = await authorize(id, session);
    if ('error' in auth) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

    // Soft delete: desactivar en lugar de borrar (mantiene historial de verificaciones)
    auth.taller.isActive = false;
    await auth.taller.save();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[admin.talleres.DELETE]', error);
    return NextResponse.json({ ok: false, error: 'Error al desactivar' }, { status: 500 });
  }
}