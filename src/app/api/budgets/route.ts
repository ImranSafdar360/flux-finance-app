import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Budget from '@/models/Budget';
import Expense from '@/models/Expense';
import ActivityLog from '@/models/ActivityLog';
import { getExchangeRates } from '@/lib/currency';

// GET /api/budgets - Get all budgets for the user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const displayCurrency = searchParams.get('displayCurrency') || '';

    const budgets = await Budget.find({ userId: session.user.id }).sort({ createdAt: -1 });

    // Fetch rates once for efficiency
    const rates = await getExchangeRates();

    const convertWithRates = (amount: number, from: string, to: string): number => {
      try {
        if (!from || !to || from === to) return amount;
        const fromRate = (rates as any)[from] || 1;
        const toRate = (rates as any)[to] || 1;
        const usdAmount = amount / fromRate;
        return usdAmount * toRate;
      } catch {
        return amount;
      }
    };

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
          spent = expenses.reduce((sum, expense) => sum + convertWithRates(expense.amount, expense.currency, budget.currency), 0);
        } else {
          // Calculate total spent for a general (no-category) budget.
          // Exclude expenses that fall into any overlapping category-specific budget window;
          // this prevents double-counting when a category budget also exists.
          const start = new Date(budget.startDate);
          const end = new Date(budget.endDate);

          // Fetch all expenses in the general budget window
          const expenses = await Expense.find({
            userId: session.user.id,
            date: { $gte: start, $lte: end },
          }).populate('category', '_id');

          // Pre-compute overlapping category budgets
          const overlappingCategoryBudgets = budgets.filter((b2: any) => {
            if (!b2.category) return false;
            const s2 = new Date(b2.startDate);
            const e2 = new Date(b2.endDate);
            return s2 <= end && e2 >= start; // overlap with general budget window
          });

          const includeExpense = (exp: any) => {
            // If this expense's category has a budget overlapping the expense date, exclude from general
            const expDate = new Date(exp.date);
            for (const cb of overlappingCategoryBudgets) {
              // match by id string
              const catId = typeof exp.category === 'object' ? String(exp.category?._id) : String(exp.category);
              if (String(cb.category) === catId) {
                const cbStart = new Date(cb.startDate);
                const cbEnd = new Date(cb.endDate);
                if (cbStart <= expDate && cbEnd >= expDate) {
                  return false; // covered by a category-specific budget
                }
              }
            }
            return true;
          };

          for (const exp of expenses) {
            if (includeExpense(exp)) {
              spent += convertWithRates(exp.amount, exp.currency, budget.currency);
            }
          }
        }

        const remaining = budget.amount - spent;
        const percentageUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

        const result: any = {
          ...budget.toObject(),
          spent,
          remaining,
          percentageUsed,
        };

        if (displayCurrency) {
          const displayAmount = convertWithRates(budget.amount, budget.currency, displayCurrency);
          const displaySpent = convertWithRates(spent, budget.currency, displayCurrency);
          const displayRemaining = convertWithRates(remaining, budget.currency, displayCurrency);
          result.display = {
            currency: displayCurrency,
            amount: displayAmount,
            spent: displaySpent,
            remaining: displayRemaining,
          };
        }

        return result;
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