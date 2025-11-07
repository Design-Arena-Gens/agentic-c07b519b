import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { verifyToken } from '@/lib/auth';
import { MealSelection } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = token ? verifyToken(token) : null;

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const date = request.nextUrl.searchParams.get('date');
    const selections = Array.from(storage.selections.values()).filter(
      s => s.userId === user.id && (!date || s.date === date)
    );

    return NextResponse.json(selections);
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

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const selectionData = await request.json();
    const selectionKey = `${user.id}-${selectionData.date}`;

    const selection: MealSelection = {
      id: selectionKey,
      userId: user.id,
      menuId: selectionData.menuId,
      date: selectionData.date,
      breakfast: selectionData.breakfast ?? false,
      lunch: selectionData.lunch ?? false,
      snacks: selectionData.snacks ?? false,
      specialRequests: selectionData.specialRequests,
      createdAt: new Date().toISOString(),
    };

    storage.selections.set(selectionKey, selection);
    return NextResponse.json(selection, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
