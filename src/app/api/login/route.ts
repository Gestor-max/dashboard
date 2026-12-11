import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { COOKIE_NAME, createSessionToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body?.username || '').trim();
    const password = String(body?.password || '');

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Ingresa username y password.' },
        { status: 400 },
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        username,
        password,
      },
      select: {
        id: true,
      },
      orderBy: { id: 'desc' },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Credenciales inválidas.' },
        { status: 401 },
      );
    }

    const token = createSessionToken(order.id);
    const res = NextResponse.json({ ok: true, orderId: order.id });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Error al iniciar sesión.' },
      { status: 500 },
    );
  }
}
