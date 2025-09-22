'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Plus, 
  Target,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Budget {
  _id: string;
  name: string;
  amount: number;
  currency: string;
  category?: {
    _id: string;
    name: string;
    color: string;
  };
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  isActive: boolean;
  spent?: number;
  remaining?: number;
  percentageUsed?: number;
  createdAt: string;
  updatedAt: string;
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/budgets');
      if (response.ok) {
        const data = await response.json();
        setBudgets(Array.isArray(data) ? data : []);
      } else {
        toast.error('Failed to fetch budgets');
      }
    } catch (error) {
      console.error('Error fetching budgets:', error);
      toast.error('Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBudget = async (budgetId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/budgets/${budgetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        toast.success(`Budget ${!isActive ? 'activated' : 'deactivated'} successfully`);
        fetchBudgets();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update budget');
      }
    } catch (error) {
      console.error('Error updating budget:', error);
      toast.error('Failed to update budget');
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getBudgetStatus = (budget: Budget) => {
    if (!budget.spent) return 'on-track';
    const percentage = budget.percentageUsed || 0;
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 80) return 'warning';
    return 'on-track';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'exceeded': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      default: return 'text-green-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'exceeded': return <AlertTriangle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const totalBudgetAmount = budgets
    .filter(budget => budget.isActive)
    .reduce((sum, budget) => sum + budget.amount, 0);

  const totalSpent = budgets
    .filter(budget => budget.isActive)
    .reduce((sum, budget) => sum + (budget.spent || 0), 0);

  const activeBudgets = budgets.filter(budget => budget.isActive);
  const exceededBudgets = activeBudgets.filter(budget => (budget.percentageUsed || 0) >= 100);
  const warningBudgets = activeBudgets.filter(budget => {
    const percentage = budget.percentageUsed || 0;
    return percentage >= 80 && percentage < 100;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Budget Management</h1>
          <p className="text-muted-foreground">
            Track your spending against your budgets
          </p>
        </div>
        <Button asChild>
          <Link href="/budgets/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Budget
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalBudgetAmount, 'USD')}
            </div>
            <p className="text-xs text-muted-foreground">
              {activeBudgets.length} active budgets
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalSpent, 'USD')}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalBudgetAmount > 0 ? ((totalSpent / totalBudgetAmount) * 100).toFixed(1) : 0}% of budget
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On Track</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeBudgets.filter(budget => getBudgetStatus(budget) === 'on-track').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Budgets on track
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {warningBudgets.length + exceededBudgets.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {exceededBudgets.length} exceeded, {warningBudgets.length} warning
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Budgets List */}
      <div className="space-y-4">
        {budgets.length > 0 ? (
          budgets.map((budget) => {
            const status = getBudgetStatus(budget);
            const statusColor = getStatusColor(status);
            const statusIcon = getStatusIcon(status);

            return (
              <Card key={budget._id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Target className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div>
                        <div className="font-medium">{budget.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {budget.category ? budget.category.name : 'General'} • {budget.period}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(budget.startDate)} - {formatDate(budget.endDate)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-lg font-bold">
                          {formatCurrency(budget.spent || 0, budget.currency)} / {formatCurrency(budget.amount, budget.currency)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {budget.remaining && budget.remaining > 0 ? (
                            <span className="text-green-600">
                              {formatCurrency(budget.remaining, budget.currency)} remaining
                            </span>
                          ) : (
                            <span className="text-red-600">
                              {budget.remaining && formatCurrency(Math.abs(budget.remaining), budget.currency)} over budget
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          {statusIcon}
                          <span className={`text-sm font-medium ${statusColor}`}>
                            {status === 'exceeded' ? 'Exceeded' : status === 'warning' ? 'Warning' : 'On Track'}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <div className="w-32">
                          <Progress 
                            value={Math.min(budget.percentageUsed || 0, 100)} 
                            className="h-2"
                          />
                          <div className="text-xs text-muted-foreground mt-1 text-right">
                            {(budget.percentageUsed || 0).toFixed(1)}%
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleBudget(budget._id, budget.isActive)}
                          >
                            {budget.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/budgets/${budget._id}/edit`}>
                              Edit
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No budgets created</h3>
              <p className="text-muted-foreground mb-4">
                Create your first budget to start tracking your spending goals.
              </p>
              <Button asChild>
                <Link href="/budgets/new">Create Budget</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
