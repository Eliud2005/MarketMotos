// src/app/api/motos/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { Moto } from '@/models/Moto';
import { getSessionFromCookies } from '@/lib/auth';

async function getMotoAndAuthorize(id: string, userId: string) {
  await dbConnect();
  let moto;
  try {
    moto = await Moto.findById(id).select('+plateNumber +identificationNumber');
  } catch {
    return { error: 'ID invalido', status: 400 } as const;
  }
  if (!moto) return { error: 'Moto no encontrada', status: 404 } as const;
  if (moto.sellerId.toString() !== userId) {
    return { error: 'No autorizado', status: 403 } as const;
  }
  return { moto } as const;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ ok: false, error: 'No autenticado' }, { status: 401 });
    }

    const { id } = await params;
    const auth = await getMotoAndAuthorize(id, session.userId);
    if ('error' in auth) {
      return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
    }
    const { moto } = auth;

    const body = await req.json();

    if (body.action) {
      const { action } = body;

      if (action === 'mark_sold') {
        moto.saleStatus = 'sold';
        moto.soldAt = new Date();
      } else if (action === 'pause') {
        if (moto.saleStatus !== 'available') {
          return NextResponse.json(
            { ok: false, error: 'Solo puedes pausar motos publicadas' },
            { status: 400 }
          );
        }
        moto.saleStatus = 'paused';
      } else if (action === 'reactivate') {
        if (moto.saleStatus !== 'paused' && moto.saleStatus !== 'draft') {
          return NextResponse.json(
            { ok: false, error: 'Solo puedes reactivar motos pausadas o en borrador' },
            { status: 400 }
          );
        }
        moto.saleStatus = 'available';
        moto.soldAt = null;
      } else {
        return NextResponse.json({ ok: false, error: 'Accion invalida' }, { status: 400 });
      }

      await moto.save();
      return NextResponse.json({
        ok: true,
        moto: { _id: moto._id.toString(), saleStatus: moto.saleStatus },
      });
    }

    const editableFields = [
      'brand', 'model', 'year', 'plateNumber', 'identificationNumber',
      'price', 'mileage', 'engineCc', 'features', 'description',
      'images', 'municipality',
    ] as const;

    for (const key of editableFields) {
      if (body[key] !== undefined) {
        if (key === 'plateNumber' || key === 'identificationNumber') {
          (moto as any)[key] = String(body[key]).toUpperCase();
        } else if (key === 'year' || key === 'price' || key === 'mileage' || key === 'engineCc') {
          (moto as any)[key] = Number(body[key]);
        } else {
          (moto as any)[key] = body[key];
        }
      }
    }

    await moto.save();
    return NextResponse.json({ ok: true, moto: { _id: moto._id.toString() } });
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      const mensaje =
        field === 'identificationNumber'
          ? 'Este NIV ya esta registrado en otra moto'
          : 'Ese valor ya existe';
      return NextResponse.json({ ok: false, error: mensaje }, { status: 409 });
    }
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json(
        { ok: false, error: first?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }
    console.error('[motos.PATCH]', error);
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
    if (!session) {
      return NextResponse.json({ ok: false, error: 'No autenticado' }, { status: 401 });
    }

    const { id } = await params;
    const auth = await getMotoAndAuthorize(id, session.userId);
    if ('error' in auth) {
      return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    await auth.moto.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[motos.DELETE]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al eliminar la moto' },
      { status: 500 }
    );
  }
}