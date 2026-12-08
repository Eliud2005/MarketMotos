// src/app/api/admin/motos/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { getSessionFromCookies } from '@/lib/auth';

async function getMotoAndAuthorize(id: string, session: any) {
  await dbConnect();
  let moto;
  try {
    moto = await Moto.findById(id);
  } catch {
    return { error: 'ID invalido', status: 400 } as const;
  }
  if (!moto) return { error: 'Moto no encontrada', status: 404 } as const;
  if (
    session.role === 'admin' &&
    !session.managedMunicipalities.includes(moto.municipality)
  ) {
    return { error: 'No autorizado para esta moto', status: 403 } as const;
  }
  return { moto } as const;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies();
    if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
      return NextResponse.json(
        { ok: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const auth = await getMotoAndAuthorize(id, session);
    if ('error' in auth) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }
    const { moto } = auth;

    const body = await req.json();

    if (body.action === 'pause') {
      if (moto.saleStatus !== 'available') {
        return NextResponse.json(
          { ok: false, error: 'Solo se pueden pausar motos publicadas' },
          { status: 400 }
        );
      }
      moto.saleStatus = 'paused';
    } else if (body.action === 'reactivate') {
      if (moto.saleStatus !== 'paused' && moto.saleStatus !== 'draft') {
        return NextResponse.json(
          { ok: false, error: 'Solo se pueden reactivar pausadas o en borrador' },
          { status: 400 }
        );
      }
      moto.saleStatus = 'available';
    } else {
      return NextResponse.json(
        { ok: false, error: 'Accion invalida' },
        { status: 400 }
      );
    }

    await moto.save();
    return NextResponse.json({
      ok: true,
      moto: { _id: moto._id.toString(), saleStatus: moto.saleStatus },
    });
  } catch (error) {
    console.error('[admin.motos.PATCH]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al actualizar la moto' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies();
    if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
      return NextResponse.json(
        { ok: false, error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const auth = await getMotoAndAuthorize(id, session);
    if ('error' in auth) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    await auth.moto.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[admin.motos.DELETE]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al eliminar la moto' },
      { status: 500 }
    );
  }
}