// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { hashPassword, signSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, phone, password, municipality } = body;

    if (!firstName || !lastName || !email || !phone || !password || !municipality) {
      return NextResponse.json(
        { ok: false, error: 'Todos los campos son obligatorios' },
        { status: 400 }
      );
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { ok: false, error: 'La contrasena debe tener al menos 8 caracteres' },
        { status: 400 }
      );
    }

    await dbConnect();

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      passwordHash,
      municipality,
      role: 'user',
      managedMunicipalities: [],
      workshopId: null,
    });

    const token = await signSession({
      userId: user._id.toString(),
      role: user.role,
      municipality: user.municipality,
      managedMunicipalities: user.managedMunicipalities,
      workshopId: null,
    });

    await setSessionCookie(token);

    return NextResponse.json(
      {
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
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] ?? 'campo';
      const mensaje =
        field === 'email'
          ? 'Este email ya esta registrado'
          : field === 'phone'
            ? 'Este telefono ya esta registrado'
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
    console.error('[register]', error);
    return NextResponse.json(
      { ok: false, error: 'Error al crear la cuenta' },
      { status: 500 }
    );
  }
}