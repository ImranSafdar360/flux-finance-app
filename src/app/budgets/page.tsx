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
import { useSession } from 'next-auth/react';
import { formatDateInTimezone } from '@/lib/utils';
import { convertCurrency, type CurrencyCode } from '@/lib/currency';
import { useRegional } from '@/components/providers/RegionalProvider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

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
  const { data: session } = useSession();
  const { currency: regionalCurrency, timezone } = useRegional();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  const [displayCurrency, setDisplayCurrency] = useState<string>('USD');
  useEffect(() => {
    setDisplayCurrency(regionalCurrency || 'USD');
  }, [regionalCurrency]);

  useEffect(() => {
    fetchBudgets();
  }, [displayCurrency]);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/budgets?displayCurrency=${displayCurrency}`);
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
    return formatDateInTimezone(dateString, timezone || session?.user?.timezone || 'UTC', {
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

  const [totals, setTotals] = useState<{ totalBudgetAmount: number; totalSpent: number }>({ totalBudgetAmount: 0, totalSpent: 0 });
  const [convertedById, setConvertedById] = useState<Record<string, { amount: number; spent: number; remaining: number }>>({});
  const [allocationOpen, setAllocationOpen] = useState(false);
  const [allocationLoading, setAllocationLoading] = useState(false);
  const [allocationBudgetName, setAllocationBudgetName] = useState('');
  const [allocationItems, setAllocationItems] = useState<Array<{ _id: string; description: string; date: string; categoryName: string; converted: number }>>([]);

  useEffect(() => {
    const run = async () => {
      const active = budgets.filter(b => b.isActive);
      let tBudget = 0;
      let tSpent = 0;
      for (const b of active) {
        try {
          if ((b as any).display?.currency === displayCurrency) {
            tBudget += (b as any).display.amount;
            tSpent += (b as any).display.spent;
          } else {
            tBudget += await convertCurrency(b.amount, b.currency as CurrencyCode, displayCurrency as CurrencyCode);
            tSpent += await convertCurrency(b.spent || 0, b.currency as CurrencyCode, displayCurrency as CurrencyCode);
          }
        } catch {
          tBudget += b.amount;
          tSpent += b.spent || 0;
        }
      }
      setTotals({ totalBudgetAmount: tBudget, totalSpent: tSpent });
    };
    run();
  }, [budgets, displayCurrency]);

  useEffect(() => {
    const run = async () => {
      const map: Record<string, { amount: number; spent: number; remaining: number }> = {};
      for (const b of budgets) {
        try {
          const amount = (b as any).display?.currency === displayCurrency
            ? (b as any).display.amount
            : await convertCurrency(b.amount, b.currency as CurrencyCode, displayCurrency as CurrencyCode);
          const spent = (b as any).display?.currency === displayCurrency
            ? (b as any).display.spent
            : await convertCurrency(b.spent || 0, b.currency as CurrencyCode, displayCurrency as CurrencyCode);
          const remaining = (b as any).display?.currency === displayCurrency
            ? (b as any).display.remaining
            : await convertCurrency(b.remaining || (b.amount - (b.spent || 0)), b.currency as CurrencyCode, displayCurrency as CurrencyCode);
          map[b._id] = { amount, spent, remaining };
        } catch {
          map[b._id] = { amount: b.amount, spent: b.spent || 0, remaining: b.remaining || (b.amount - (b.spent || 0)) };
        }
      }
      setConvertedById(map);
    };
    run();
  }, [budgets, displayCurrency]);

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

  const openAllocation = async (budget: any) => {
    try {
      setAllocationLoading(true);
      setAllocationBudgetName(budget.name);
      setAllocationItems([]);
      setAllocationOpen(true);

      const startStr = new Date(budget.startDate).toISOString();
      const endStr = new Date(budget.endDate).toISOString();
      const url = `/api/expenses?limit=1000&startDate=${encodeURIComponent(startStr)}&endDate=${encodeURIComponent(endStr)}` + (budget.category?._id || budget.category ? `&category=${budget.category?._id || budget.category}` : '');
      const res = await fetch(url);
      const json = res.ok ? await res.json() : { expenses: [] };
      const items: any[] = Array.isArray(json) ? json : (Array.isArray(json.expenses) ? json.expenses : []);

      // For general budgets, exclude expenses covered by overlapping category budgets
      let filtered = items as any[];
      if (!budget.category) {
        const start = new Date(budget.startDate);
        const end = new Date(budget.endDate);
        const overlappingCategoryBudgets = budgets.filter((b2: any) => b2.category && (new Date(b2.startDate) <= end && new Date(b2.endDate) >= start));
        filtered = items.filter((exp) => {
          const expDate = new Date(exp.date);
          const expCat = typeof exp.category === 'object' ? String(exp.category?._id) : String(exp.category);
          for (const cb of overlappingCategoryBudgets) {
            if (String(cb.category) === expCat) {
              const cbStart = new Date(cb.startDate);
              const cbEnd = new Date(cb.endDate);
              if (cbStart <= expDate && cbEnd >= expDate) return false;
            }
          }
          return true;
        });
      }

      const mapped: Array<{ _id: string; description: string; date: string; categoryName: string; converted: number }> = [];
      for (const exp of filtered) {
        const converted = await convertCurrency(exp.amount || 0, (exp.currency || budget.currency) as CurrencyCode, displayCurrency as CurrencyCode);
        mapped.push({
          _id: exp._id,
          description: exp.description,
          date: exp.date,
          categoryName: typeof exp.category === 'object' ? (exp.category?.name || 'Other') : (exp.category || 'Other'),
          converted,
        });
      }
      setAllocationItems(mapped);
    } catch (e) {
      // ignore; dialog will show empty
    } finally {
      setAllocationLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Budget Management</h1>
          <p className="text-muted-foreground">
            Track your spending against your budgets
          </p>
          <p className="text-xs text-muted-foreground mt-1">Displaying amounts in {displayCurrency}</p>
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
              {formatCurrency(totals.totalBudgetAmount, displayCurrency)}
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
              {formatCurrency(totals.totalSpent, displayCurrency)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totals.totalBudgetAmount > 0 ? ((totals.totalSpent / totals.totalBudgetAmount) * 100).toFixed(1) : 0}% of budget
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
                          {formatCurrency(convertedById[budget._id]?.spent ?? (budget.spent || 0), displayCurrency)} / {formatCurrency(convertedById[budget._id]?.amount ?? budget.amount, displayCurrency)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {(((convertedById[budget._id]?.remaining) ?? (budget.remaining)) ?? 0) > 0 ? (
                            <span className="text-green-600">
                              {formatCurrency(((convertedById[budget._id]?.remaining) ?? (budget.remaining)) ?? 0, displayCurrency)} remaining
                            </span>
                          ) : (
                            <span className="text-red-600">
                              {formatCurrency(Math.abs(((convertedById[budget._id]?.remaining) ?? (budget.remaining)) ?? 0), displayCurrency)} over budget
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
                          <Button variant="outline" size="sm" onClick={() => openAllocation(budget)}>
                            Allocation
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
      <Dialog open={allocationOpen} onOpenChange={setAllocationOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Budget Allocation • {allocationBudgetName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {allocationLoading ? (
              <div className="text-sm text-muted-foreground">Loading expenses…</div>
            ) : allocationItems.length === 0 ? (
              <div className="text-sm text-muted-foreground">No expenses allocated to this budget in the selected period.</div>
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-auto">
                {allocationItems.map((it) => (
                  <div key={it._id} className="flex items-center justify-between border rounded-md p-2">
                    <div>
                      <div className="text-sm font-medium">{it.description}</div>
                      <div className="text-xs text-muted-foreground">{it.categoryName} • {new Date(it.date).toLocaleDateString()}</div>
                    </div>
                    <div className="text-sm font-semibold">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: displayCurrency }).format(it.converted)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
