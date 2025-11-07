import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const user = token ? verifyToken(token) : null;

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const date = request.nextUrl.searchParams.get('date');
    const selections = Array.from(storage.selections.values()).filter(
      s => !date || s.date === date
    );

    const summary = {
      date: date || 'all',
      totalSelections: selections.length,
      breakfast: selections.filter(s => s.breakfast).length,
      lunch: selections.filter(s => s.lunch).length,
      snacks: selections.filter(s => s.snacks).length,
      selections,
    };

    return NextResponse.json(summary);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
