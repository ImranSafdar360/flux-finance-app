import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Budget from '@/models/Budget';
import Expense from '@/models/Expense';
import ActivityLog from '@/models/ActivityLog';

// GET /api/budgets - Get all budgets for the user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const budgets = await Budget.find({ userId: session.user.id }).sort({ createdAt: -1 });

    // Calculate spent amounts for each budget
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        let spent = 0;
        
        if (budget.category) {
          // Calculate spent for specific category
          const expenses = await Expense.find({
            userId: session.user.id,
            category: budget.category,
            date: {
              $gte: new Date(budget.startDate),
              $lte: new Date(budget.endDate),
            },
          });
          spent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        } else {
          // Calculate total spent for general budget
          const expenses = await Expense.find({
            userId: session.user.id,
            date: {
              $gte: new Date(budget.startDate),
              $lte: new Date(budget.endDate),
            },
          });
          spent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        }

        const remaining = budget.amount - spent;
        const percentageUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

        return {
          ...budget.toObject(),
          spent,
          remaining,
          percentageUsed,
        };
      })
    );

    return NextResponse.json(budgetsWithSpent);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    );
  }
}

// POST /api/budgets - Create a new budget
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const {
      name,
      amount,
      currency = 'USD',
      category,
      period,
      startDate,
      endDate,
    } = body;

    if (!name || !amount || !period || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields: name, amount, period, startDate, endDate' },
        { status: 400 }
      );
    }

    const budget = new Budget({
      userId: session.user.id,
      name,
      amount,
      currency,
      category,
      period,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    await budget.save();

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'create',
      entityType: 'budget',
      entityId: budget._id.toString(),
      details: {
        description: `Created budget: ${budget.name} - ${budget.amount}`,
        newValue: budget,
      },
    });

    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    console.error('Error creating budget:', error);
    return NextResponse.json(
      { error: 'Failed to create budget' },
      { status: 500 }
    );
  }
}