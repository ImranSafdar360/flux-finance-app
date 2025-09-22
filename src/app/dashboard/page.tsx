'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  Plus,
  Eye,
  Calendar,
  Target
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  monthlyBudget: number;
  budgetUsed: number;
  recentTransactions: Array<{
    _id: string;
    description: string;
    amount: number;
    category: string;
    date: string;
    type: 'expense' | 'income';
  }>;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') {
      setLoading(true);
    } else if (session?.user?.id) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [session, status]);

  const fetchDashboardData = async () => {
    try {
      // Check if user is authenticated
      if (!session?.user?.id) {
        console.log('User not authenticated, skipping data fetch');
        return;
      }

      // Fetch expenses
      const expensesResponse = await fetch('/api/expenses');
      let expenses = [];
      if (expensesResponse.ok) {
        const expensesData = await expensesResponse.json();
        expenses = Array.isArray(expensesData) ? expensesData : [];
        console.log('Expenses data:', expenses);
      } else {
        const errorText = await expensesResponse.text();
        console.error('Failed to fetch expenses:', expensesResponse.status, errorText);
        if (expensesResponse.status === 401) {
          console.log('User not authenticated for expenses API');
        }
      }

      // Fetch income
      const incomeResponse = await fetch('/api/income');
      let income = [];
      if (incomeResponse.ok) {
        const incomeData = await incomeResponse.json();
        income = Array.isArray(incomeData) ? incomeData : [];
        console.log('Income data:', income);
      } else {
        const errorText = await incomeResponse.text();
        console.error('Failed to fetch income:', incomeResponse.status, errorText);
        if (incomeResponse.status === 401) {
          console.log('User not authenticated for income API');
        }
      }

      // Fetch budgets
      const budgetsResponse = await fetch('/api/budgets');
      let budgets = [];
      if (budgetsResponse.ok) {
        const budgetsData = await budgetsResponse.json();
        budgets = Array.isArray(budgetsData) ? budgetsData : [];
        console.log('Budgets data:', budgets);
      } else {
        const errorText = await budgetsResponse.text();
        console.error('Failed to fetch budgets:', budgetsResponse.status, errorText);
        if (budgetsResponse.status === 401) {
          console.log('User not authenticated for budgets API');
        }
      }

      // Calculate totals
      const totalExpenses = expenses.reduce((sum: number, expense: { amount: number }) => sum + (expense.amount || 0), 0);
      const totalIncome = income.reduce((sum: number, inc: { amount: number }) => sum + (inc.amount || 0), 0);
      const balance = totalIncome - totalExpenses;

      // Calculate monthly budget
      const monthlyBudget = budgets
        .filter((budget: { period: string; isActive: boolean }) => budget.period === 'monthly' && budget.isActive)
        .reduce((sum: number, budget: { amount: number }) => sum + budget.amount, 0);

      const budgetUsed = monthlyBudget > 0 ? (totalExpenses / monthlyBudget) * 100 : 0;

      // Recent transactions (combine expenses and income)
      const recentTransactions = [
        ...expenses.slice(0, 5).map((expense: { _id: string; description: string; amount: number; category: string; date: string }) => ({
          _id: expense._id,
          description: expense.description,
          amount: -expense.amount,
          category: expense.category,
          date: expense.date,
          type: 'expense' as const,
        })),
        ...income.slice(0, 3).map((inc: { _id: string; source: string; amount: number; date: string }) => ({
          _id: inc._id,
          description: inc.source,
          amount: inc.amount,
          category: 'Income',
          date: inc.date,
          type: 'income' as const,
        })),
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);

      // Category breakdown
      const categoryMap = new Map();
      expenses.forEach((expense: { category: string; amount: number }) => {
        const category = expense.category || 'Other';
        if (categoryMap.has(category)) {
          categoryMap.set(category, categoryMap.get(category) + expense.amount);
        } else {
          categoryMap.set(category, expense.amount);
        }
      });

      const categoryBreakdown = Array.from(categoryMap.entries())
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 4);

      setStats({
        totalIncome,
        totalExpenses,
        balance,
        monthlyBudget,
        budgetUsed,
        recentTransactions,
        categoryBreakdown,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Please sign in to view your dashboard</p>
        <Button asChild className="mt-4">
          <Link href="/auth/signin">Sign In</Link>
        </Button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
        <Button onClick={fetchDashboardData} className="mt-4">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {session?.user?.name || 'User'}!
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s an overview of your financial activity.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/expenses/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/expenses">
              <Eye className="mr-2 h-4 w-4" />
              View All
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${stats.totalIncome.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${stats.totalExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${stats.balance.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.balance >= 0 ? 'Positive balance' : 'Negative balance'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Usage</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.budgetUsed.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              ${stats.monthlyBudget.toLocaleString()} monthly budget
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions and Category Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your latest financial activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentTransactions.length > 0 ? (
                stats.recentTransactions.map((transaction) => (
                  <div key={transaction._id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        transaction.type === 'income' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <div className="text-sm font-medium">{transaction.description}</div>
                        <div className="text-xs text-muted-foreground">
                          {transaction.category} • {new Date(transaction.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className={`text-sm font-bold ${
                      transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.amount >= 0 ? '+' : ''}${Math.abs(transaction.amount).toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No transactions yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>Your spending by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.categoryBreakdown.length > 0 ? (
                stats.categoryBreakdown.map((category, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{category.category}</span>
                      <span className="text-sm font-bold">${category.amount.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full"
                        style={{ width: `${Math.min(category.percentage, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {category.percentage.toFixed(1)}% of total expenses
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No expense data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Add Expense
            </CardTitle>
            <CardDescription>Record a new expense</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/expenses/new">Add Expense</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Add Income
            </CardTitle>
            <CardDescription>Record new income</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/income/new">Add Income</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              View Reports
            </CardTitle>
            <CardDescription>Analyze your spending</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/reports">View Reports</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}