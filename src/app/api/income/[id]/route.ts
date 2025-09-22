import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Income from '@/models/Income';
import ActivityLog from '@/models/ActivityLog';

// GET /api/income/[id] - Get a specific income entry
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const income = await Income.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!income) {
      return NextResponse.json({ error: 'Income not found' }, { status: 404 });
    }

    return NextResponse.json(income);
  } catch (error) {
    console.error('Error fetching income:', error);
    return NextResponse.json(
      { error: 'Failed to fetch income' },
      { status: 500 }
    );
  }
}

// PUT /api/income/[id] - Update an income entry
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const income = await Income.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!income) {
      return NextResponse.json({ error: 'Income not found' }, { status: 404 });
    }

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

    const oldIncome = income.toObject(); // Capture old state for logging

    income.amount = amount;
    income.currency = currency;
    income.source = source;
    income.date = new Date(date);
    income.isRecurring = isRecurring;
    income.recurrencePattern = recurrencePattern;
    income.notes = notes;

    await income.save();

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'update',
      entityType: 'income',
      entityId: income._id.toString(),
      details: {
        description: `Updated income: ${income.source}`,
        oldValue: oldIncome,
        newValue: income.toObject(),
      },
    });

    return NextResponse.json(income);
  } catch (error) {
    console.error('Error updating income:', error);
    return NextResponse.json(
      { error: 'Failed to update income' },
      { status: 500 }
    );
  }
}

// DELETE /api/income/[id] - Delete an income entry
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const income = await Income.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!income) {
      return NextResponse.json({ error: 'Income not found' }, { status: 404 });
    }

    // Log activity before deletion
    await ActivityLog.create({
      userId: session.user.id,
      action: 'delete',
      entityType: 'income',
      entityId: income._id.toString(),
      details: {
        description: `Deleted income: ${income.source}`,
        oldValue: income,
      },
    });

    await Income.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Income deleted successfully' });
  } catch (error) {
    console.error('Error deleting income:', error);
    return NextResponse.json(
      { error: 'Failed to delete income' },
      { status: 500 }
    );
  }
}
