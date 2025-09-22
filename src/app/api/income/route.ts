import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Income from '@/models/Income';
import ActivityLog from '@/models/ActivityLog';

// GET /api/income - Get all income for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const source = searchParams.get('source');

    const query: Record<string, unknown> = { userId: session.user.id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) (query.date as Record<string, unknown>).$gte = new Date(startDate);
      if (endDate) (query.date as Record<string, unknown>).$lte = new Date(endDate);
    }

    if (source) {
      query.source = { $regex: source, $options: 'i' };
    }

    const income = await Income.find(query).sort({ date: -1 });

    return NextResponse.json(income);
  } catch (error) {
    console.error('Error fetching income:', error);
    return NextResponse.json(
      { error: 'Failed to fetch income' },
      { status: 500 }
    );
  }
}

// POST /api/income - Create new income
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const {
      amount,
      currency,
      source,
      date,
      isRecurring,
      recurrencePattern,
      notes,
    } = body;

    // Validate required fields
    if (!amount || !source || !date) {
      return NextResponse.json(
        { error: 'Amount, source, and date are required' },
        { status: 400 }
      );
    }

    const income = await Income.create({
      userId: session.user.id,
      amount: parseFloat(amount),
      currency: currency || 'USD',
      source,
      date: new Date(date),
      isRecurring: isRecurring || false,
      recurrencePattern: isRecurring ? recurrencePattern : undefined,
      notes,
    });

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'create',
      entityType: 'income',
      entityId: income._id.toString(),
      details: {
        description: `Added income: ${income.source}`,
        newValue: income.toObject(),
      },
    });

    return NextResponse.json(income, { status: 201 });
  } catch (error) {
    console.error('Error creating income:', error);
    return NextResponse.json(
      { error: 'Failed to create income' },
      { status: 500 }
    );
  }
}