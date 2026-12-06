// src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { verifyPassword, signSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { ok: false, error: 'Email/teléfono y contraseña son obligatorios' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Detectar si el identifier es email (@) o teléfono
    const query = identifier.includes('@')
      ? { email: identifier.toLowerCase().trim() }
      : { phone: identifier.trim() };

    const user = await User.findOne(query).select('+passwordHash');

    if (!user || !user.isActive) {
      return NextResponse.json(
        { ok: false, error: 'Credenciales incorrectas' },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { ok: false, error: 'Credenciales incorrectas' },
        { status: 401 }
      );
    }

    const token = await signSession({
      userId: user._id.toString(),
      role: user.role,
      municipality: user.municipality,
      managedMunicipalities: user.managedMunicipalities,
      workshopId: user.workshopId ? user.workshopId.toString() : null,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      ok: true,
      user: {
        _id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        municipality: user.municipality,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    console.error('[login]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al iniciar sesión' },
      { status: 500 }
    );
  }
}