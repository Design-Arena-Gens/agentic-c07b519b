import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const date = request.nextUrl.searchParams.get('date');
    if (date) {
      const menu = storage.menus.get(date);
      if (!menu) {
        return NextResponse.json({ error: 'Menu not found' }, { status: 404 });
      }
      return NextResponse.json(menu);
    }

    const menus = Array.from(storage.menus.values());
    return NextResponse.json(menus);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = token ? verifyToken(token) : null;

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const menuData = await request.json();
    const menu = {
      ...menuData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    storage.menus.set(menu.date, menu);
    return NextResponse.json(menu, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
