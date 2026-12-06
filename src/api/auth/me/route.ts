// src/app/api/auth/me/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { User } from '@/models/User';
import { getSessionFromCookies } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ ok: false, user: null }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user || !user.isActive) {
      return NextResponse.json({ ok: false, user: null }, { status: 401 });
    }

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
        managedMunicipalities: user.managedMunicipalities,
        workshopId: user.workshopId ? user.workshopId.toString() : null,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    console.error('[me]', error);
    return NextResponse.json({ ok: false, user: null }, { status: 500 });
  }
}