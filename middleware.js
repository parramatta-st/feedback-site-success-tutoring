
import { NextResponse } from 'next/server';

function hash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return String(h >>> 0);
}

export function middleware(req) {
  const url = req.nextUrl.clone();
  const { pathname } = url;
  const allow = ['/login', '/api/', '/_next/', '/favicon', '/logo.svg', '/logo.png', '/favicon.png', '/styles.css'];
  if (allow.some(p => pathname.startsWith(p))) return NextResponse.next();

  const campusKey = req.cookies.get('campusKey')?.value || '';
  const auth = req.cookies.get('auth')?.value || '';

  // campus-specific password
  let expectedHash = '';
  const mapJson = process.env.TUTOR_PASSWORDS_JSON || '';
  if (mapJson) {
    try {
      const map = JSON.parse(mapJson);
      const pass = map[campusKey];
      if (pass) expectedHash = hash(pass);
    } catch {}
  }
  if (!expectedHash) {
    const global = process.env.TUTOR_PASSWORD || '';
    if (global) expectedHash = hash(global);
  }

  if (!auth || !expectedHash || auth !== expectedHash) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] };
