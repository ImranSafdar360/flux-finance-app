'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  DollarSign,
  PieChart,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

interface ReportData {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    count: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    income: number;
    expenses: number;
    balance: number;
  }>;
  topExpenses: Array<{
    description: string;
    amount: number;
    category: string;
    date: string;
  }>;
  incomeSources: Array<{
    source: string;
    amount: number;
    percentage: number;
    count: number;
  }>;
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');

  useEffect(() => {
    fetchReportData();
  }, [timeRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      // Fetch expenses
      const expensesResponse = await fetch(`/api/expenses?period=${timeRange}`);
      const expenses = expensesResponse.ok ? await expensesResponse.json() : [];

      // Fetch income
      const incomeResponse = await fetch(`/api/income?period=${timeRange}`);
      const income = incomeResponse.ok ? await incomeResponse.json() : [];

      // Calculate totals
      const totalExpenses = expenses.reduce((sum: number, expense: { amount: number }) => sum + expense.amount, 0);
      const totalIncome = income.reduce((sum: number, inc: { amount: number }) => sum + inc.amount, 0);
      const balance = totalIncome - totalExpenses;

      // Category breakdown
      const categoryMap = new Map();
      expenses.forEach((expense: { category: string; amount: number }) => {
        const category = expense.category || 'Other';
        if (categoryMap.has(category)) {
          const existing = categoryMap.get(category);
          categoryMap.set(category, {
            amount: existing.amount + expense.amount,
            count: existing.count + 1,
          });
        } else {
          categoryMap.set(category, {
            amount: expense.amount,
            count: 1,
          });
        }
      });

      const categoryBreakdown = Array.from(categoryMap.entries())
        .map(([category, data]) => ({
          category,
          amount: data.amount,
          percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
          count: data.count,
        }))
        .sort((a, b) => b.amount - a.amount);

      // Income sources breakdown
      const sourceMap = new Map();
      income.forEach((inc: { source: string; amount: number }) => {
        if (sourceMap.has(inc.source)) {
          const existing = sourceMap.get(inc.source);
          sourceMap.set(inc.source, {
            amount: existing.amount + inc.amount,
            count: existing.count + 1,
          });
        } else {
          sourceMap.set(inc.source, {
            amount: inc.amount,
            count: 1,
          });
        }
      });

      const incomeSources = Array.from(sourceMap.entries())
        .map(([source, data]) => ({
          source,
          amount: data.amount,
          percentage: totalIncome > 0 ? (data.amount / totalIncome) * 100 : 0,
          count: data.count,
        }))
        .sort((a, b) => b.amount - a.amount);

      // Top expenses
      const topExpenses = expenses
        .sort((a: { amount: number }, b: { amount: number }) => b.amount - a.amount)
        .slice(0, 10)
        .map((expense: { description: string; amount: number; category: string; date: string }) => ({
          description: expense.description,
          amount: expense.amount,
          category: expense.category,
          date: expense.date,
        }));

      // Monthly trends (simplified - in a real app, you'd group by month)
      const monthlyTrends = [
        {
          month: 'Current Month',
          income: totalIncome,
          expenses: totalExpenses,
          balance: balance,
        },
      ];

      setReportData({
        totalIncome,
        totalExpenses,
        balance,
        categoryBreakdown,
        monthlyTrends,
        topExpenses,
        incomeSources,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async () => {
    try {
      // In a real app, you'd generate a PDF or CSV
      const reportText = `
Expense Tracker Report
Generated: ${new Date().toLocaleDateString()}
Period: Last ${timeRange} days

Summary:
- Total Income: $${reportData?.totalIncome.toLocaleString() || 0}
- Total Expenses: $${reportData?.totalExpenses.toLocaleString() || 0}
- Balance: $${reportData?.balance.toLocaleString() || 0}

Top Expense Categories:
${reportData?.categoryBreakdown.slice(0, 5).map(cat => 
  `- ${cat.category}: $${cat.amount.toLocaleString()} (${cat.percentage.toFixed(1)}%)`
).join('\n') || 'No data'}

Top Income Sources:
${reportData?.incomeSources.slice(0, 5).map(source => 
  `- ${source.source}: $${source.amount.toLocaleString()} (${source.percentage.toFixed(1)}%)`
).join('\n') || 'No data'}
      `;

      const blob = new Blob([reportText], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-report-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Report exported successfully');
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('Failed to export report');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Failed to load report data</p>
        <Button onClick={fetchReportData} className="mt-4">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive insights into your financial activity
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportReport} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(reportData.totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {reportData.incomeSources.length} sources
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
              {formatCurrency(reportData.totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across {reportData.categoryBreakdown.length} categories
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${reportData.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(reportData.balance)}
            </div>
            <p className="text-xs text-muted-foreground">
              {reportData.balance >= 0 ? 'Positive balance' : 'Negative balance'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <PieChart className="h-5 w-5 mr-2" />
            Expense Categories
          </CardTitle>
          <CardDescription>
            Breakdown of your spending by category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reportData.categoryBreakdown.length > 0 ? (
              reportData.categoryBreakdown.map((category, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{category.category}</span>
                    <span className="text-sm font-bold">{formatCurrency(category.amount)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{ width: `${Math.min(category.percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{category.percentage.toFixed(1)}% of total expenses</span>
                    <span>{category.count} transactions</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">No expense data available</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Income Sources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Income Sources
          </CardTitle>
          <CardDescription>
            Breakdown of your income by source
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reportData.incomeSources.length > 0 ? (
              reportData.incomeSources.map((source, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{source.source}</span>
                    <span className="text-sm font-bold text-green-600">{formatCurrency(source.amount)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${Math.min(source.percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{source.percentage.toFixed(1)}% of total income</span>
                    <span>{source.count} entries</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">No income data available</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Expenses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Top Expenses
          </CardTitle>
          <CardDescription>
            Your highest expense transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reportData.topExpenses.length > 0 ? (
              reportData.topExpenses.map((expense, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{expense.description}</div>
                    <div className="text-sm text-muted-foreground">
                      {expense.category} • {new Date(expense.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-red-600">
                    {formatCurrency(expense.amount)}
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
  );
}
