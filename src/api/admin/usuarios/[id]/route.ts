// src/app/api/admin/usuarios/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { Workshop } from '@/models/Workshop';
import { getSessionFromCookies } from '@/lib/auth';

async function getUserAndAuthorize(id: string, session: any) {
  await dbConnect();
  let user;
  try {
    user = await User.findById(id);
  } catch {
    return { error: 'ID invalido', status: 400 } as const;
  }
  if (!user) return { error: 'Usuario no encontrado', status: 404 } as const;

  // NADIE (excepto superadmin) puede tocar a un admin o superadmin
  if (
    session.role === 'admin' &&
    (user.role === 'admin' || user.role === 'superadmin')
  ) {
    return { error: 'No autorizado para gestionar administradores', status: 403 } as const;
  }

  // Admin solo sus municipios
  if (
    session.role === 'admin' &&
    !session.managedMunicipalities.includes(user.municipality)
  ) {
    return { error: 'No autorizado para este usuario', status: 403 } as const;
  }

  return { user } as const;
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
    const auth = await getUserAndAuthorize(id, session);
    if ('error' in auth) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }
    const { user } = auth;

    const body = await req.json();

    // Cambio de estado (activar/desactivar)
    if (typeof body.isActive === 'boolean') {
      if (user._id.toString() === session.userId && !body.isActive) {
        return NextResponse.json(
          { ok: false, error: 'No puedes desactivar tu propia cuenta' },
          { status: 400 }
        );
      }
      user.isActive = body.isActive;
    }

    // Cambio de rol
    if (body.role && body.role !== user.role) {
      const validRoles = ['user', 'mechanic', 'admin', 'superadmin'];
      if (!validRoles.includes(body.role)) {
        return NextResponse.json(
          { ok: false, error: 'Rol invalido' },
          { status: 400 }
        );
      }

      // ⚠️ RESTRICCIÓN CLAVE: solo superadmin puede asignar admin o superadmin
      if (
        (body.role === 'admin' || body.role === 'superadmin') &&
        session.role !== 'superadmin'
      ) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Solo un superadmin puede asignar roles de administrador',
          },
          { status: 403 }
        );
      }

      // Un admin no puede modificar el rol de otro admin (ya bloqueado por authorize)
      // pero por si acaso, doble check:
      if (
        session.role === 'admin' &&
        (user.role === 'admin' || user.role === 'superadmin')
      ) {
        return NextResponse.json(
          { ok: false, error: 'No autorizado' },
          { status: 403 }
        );
      }

      user.role = body.role;

      // Si se cambia a mechanic, debe asignar taller
      if (body.role === 'mechanic') {
        if (!body.workshopId) {
          return NextResponse.json(
            { ok: false, error: 'Un mecanico debe tener un taller asignado' },
            { status: 400 }
          );
        }
        const workshop = await Workshop.findById(body.workshopId);
        if (!workshop) {
          return NextResponse.json(
            { ok: false, error: 'Taller no encontrado' },
            { status: 404 }
          );
        }
        user.workshopId = workshop._id;
      } else {
        user.workshopId = null;
      }

      // Si se cambia a admin (solo superadmin llega aquí), debe tener managedMunicipalities
      if (body.role === 'admin') {
        if (
          !Array.isArray(body.managedMunicipalities) ||
          body.managedMunicipalities.length === 0
        ) {
          user.managedMunicipalities = [user.municipality];
        } else {
          user.managedMunicipalities = body.managedMunicipalities;
        }
      } else {
        user.managedMunicipalities = [];
      }
    }

    await user.save();

    return NextResponse.json({
      ok: true,
      user: {
        _id: user._id.toString(),
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const first = Object.values(error.errors)[0] as any;
      return NextResponse.json(
        { ok: false, error: first?.message ?? 'Datos invalidos' },
        { status: 400 }
      );
    }
    console.error('[admin.usuarios.PATCH]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al actualizar el usuario' },
      { status: 500 }
    );
  }
}