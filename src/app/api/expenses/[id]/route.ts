import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Expense from '@/models/Expense';
import Category from '@/models/Category';
import ActivityLog from '@/models/ActivityLog';

// GET /api/expenses/[id] - Get a specific expense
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
    const expense = await Expense.findOne({
      _id: id,
      userId: session.user.id,
    }).populate('category', 'name color icon');

    if (!expense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    return NextResponse.json(expense);
  } catch (error) {
    console.error('Error fetching expense:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/expenses/[id] - Update an expense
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
    const expense = await Expense.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!expense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    const body = await request.json();
    const {
      amount,
      currency,
      description,
      category,
      tags,
      paymentMethod,
      date,
      isRecurring,
      recurringPattern,
      location,
    } = body;

    // Store old values for activity log
    const oldValues = expense.toObject();

    // Update fields
    if (amount !== undefined) expense.amount = amount;
    if (currency !== undefined) expense.currency = currency;
    if (description !== undefined) expense.description = description;
    if (category !== undefined) {
      // Verify category exists
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 400 }
        );
      }
      expense.category = category;
    }
    if (tags !== undefined) expense.tags = tags;
    if (paymentMethod !== undefined) expense.paymentMethod = paymentMethod;
    if (date !== undefined) expense.date = new Date(date);
    if (isRecurring !== undefined) expense.isRecurring = isRecurring;
    if (recurringPattern !== undefined) expense.recurringPattern = recurringPattern;
    if (location !== undefined) expense.location = location;

    await expense.save();
    await expense.populate('category', 'name color icon');

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'update',
      entityType: 'expense',
      entityId: expense._id.toString(),
      details: {
        description: `Updated expense: ${expense.description}`,
        oldValue: oldValues,
        newValue: expense,
      },
    });

    return NextResponse.json(expense);
  } catch (error) {
    console.error('Error updating expense:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/expenses/[id] - Delete an expense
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
    const expense = await Expense.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!expense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    // Log activity before deletion
    await ActivityLog.create({
      userId: session.user.id,
      action: 'delete',
      entityType: 'expense',
      entityId: expense._id.toString(),
      details: {
        description: `Deleted expense: ${expense.description}`,
        oldValue: expense,
      },
    });

    await Expense.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
