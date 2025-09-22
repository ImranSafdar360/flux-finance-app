import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Budget from '@/models/Budget';
import ActivityLog from '@/models/ActivityLog';

// GET /api/budgets/[id] - Get a specific budget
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
    const budget = await Budget.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!budget) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 });
    }

    return NextResponse.json(budget);
  } catch (error) {
    console.error('Error fetching budget:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budget' },
      { status: 500 }
    );
  }
}

// PUT /api/budgets/[id] - Update a budget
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
    const budget = await Budget.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!budget) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 });
    }

    const body = await request.json();
    const {
      name,
      amount,
      currency,
      category,
      period,
      startDate,
      endDate,
      isActive,
    } = body;

    const oldBudget = budget.toObject(); // Capture old state for logging

    if (name !== undefined) budget.name = name;
    if (amount !== undefined) budget.amount = amount;
    if (currency !== undefined) budget.currency = currency;
    if (category !== undefined) budget.category = category;
    if (period !== undefined) budget.period = period;
    if (startDate !== undefined) budget.startDate = new Date(startDate);
    if (endDate !== undefined) budget.endDate = new Date(endDate);
    if (isActive !== undefined) budget.isActive = isActive;

    await budget.save();

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'update',
      entityType: 'budget',
      entityId: budget._id.toString(),
      details: {
        description: `Updated budget: ${budget.name}`,
        oldValue: oldBudget,
        newValue: budget.toObject(),
      },
    });

    return NextResponse.json(budget);
  } catch (error) {
    console.error('Error updating budget:', error);
    return NextResponse.json(
      { error: 'Failed to update budget' },
      { status: 500 }
    );
  }
}

// DELETE /api/budgets/[id] - Delete a budget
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
    const budget = await Budget.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!budget) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 });
    }

    // Log activity before deletion
    await ActivityLog.create({
      userId: session.user.id,
      action: 'delete',
      entityType: 'budget',
      entityId: budget._id.toString(),
      details: {
        description: `Deleted budget: ${budget.name}`,
        oldValue: budget,
      },
    });

    await Budget.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    console.error('Error deleting budget:', error);
    return NextResponse.json(
      { error: 'Failed to delete budget' },
      { status: 500 }
    );
  }
}
