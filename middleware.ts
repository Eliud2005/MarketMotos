// middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE = 'mm_session';

const PROTECTED_PREFIXES = ['/perfil', '/publicar', '/mis-motos', '/admin', '/mecanico'];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  );
}

async function verify(token: string) {
  try {
    const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET);
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return payload;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!isProtected(pathname)) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  const payload = await verify(token);
  if (!payload) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // /admin/* solo admin o superadmin
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (payload.role !== 'admin' && payload.role !== 'superadmin') {
      const url = req.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
  }

  // /mecanico/* solo mechanic
  if (pathname === '/mecanico' || pathname.startsWith('/mecanico/')) {
    if (payload.role !== 'mechanic') {
      const url = req.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/perfil/:path*',
    '/publicar/:path*',
    '/mis-motos/:path*',
    '/admin/:path*',
    '/mecanico/:path*',
  ],
};