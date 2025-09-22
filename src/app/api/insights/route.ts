import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Expense from '@/models/Expense';
import Income from '@/models/Income';
import Budget from '@/models/Budget';
import { generateAIInsights } from '@/lib/gemini';

// GET /api/insights - Get AI-powered insights for user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Fetch user's financial data
    const [expenses, income, budgets] = await Promise.all([
      Expense.find({
        userId: session.user.id,
        date: { $gte: startDate },
      }).populate('category', 'name'),
      
      Income.find({
        userId: session.user.id,
        date: { $gte: startDate },
      }),
      
      Budget.find({
        userId: session.user.id,
        isActive: true,
      }).populate('category', 'name'),
    ]);

    // Transform data for AI analysis
    const expenseData = expenses.map(expense => ({
      amount: expense.amount,
      category: expense.category?.name || 'Unknown',
      date: expense.date.toISOString(),
      description: expense.description,
    }));

    const incomeData = income.map(inc => ({
      amount: inc.amount,
      source: inc.source,
      date: inc.date.toISOString(),
    }));

    const budgetData = budgets.map(budget => ({
      name: budget.name,
      amount: budget.amount,
      spent: budget.spent,
      period: budget.period,
      category: budget.category?.name,
    }));

    // Generate AI insights
    const insights = await generateAIInsights(expenseData, incomeData, budgetData);

    return NextResponse.json({
      insights,
      summary: {
        totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0),
        totalIncome: income.reduce((sum, i) => sum + i.amount, 0),
        activeBudgets: budgets.length,
        period: `${period} days`,
      },
    });
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
