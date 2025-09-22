'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  CreditCard, 
  TrendingUp, 
  Activity,
  BarChart3,
  Settings
} from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { convertCurrency, type CurrencyCode } from '@/lib/currency';

interface AdminStats {
  userStats: {
    totalUsers: number;
    activeUsers: number;
    usersByRole: Array<{ _id: string; count: number }>;
  };
  financialStats: {
    totalExpenses: number;
    totalIncome: number;
    mostUsedCategories: Array<{ _id: string; totalAmount: number; count: number }>;
  };
  activityStats: {
    totalTransactions: number;
    recentActivity: Array<{
      userId: { name: string };
      action: string;
      entityType: string;
      createdAt: string;
    }>;
    activityByType: Array<{ _id: string; count: number }>;
  };
  monthlyTrends: Array<{
    _id: { year: number; month: number };
    totalExpenses: number;
  }>;
}

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [displayCurrency, setDisplayCurrency] = useState<string>('USD');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (session?.user?.currency) setDisplayCurrency(session.user.currency);
  }, [session?.user?.currency]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics');
      if (response.ok) {
        const data = await response.json();
        // Convert totals to display currency client-side (source data is aggregated sums without per-currency info, assume same as displayCurrency if missing)
        const financial = data.financial;
        const totalExpenses = await convertCurrency(financial.totalExpenses || 0, displayCurrency as CurrencyCode, displayCurrency as CurrencyCode);
        const totalIncome = await convertCurrency(financial.totalIncome || 0, displayCurrency as CurrencyCode, displayCurrency as CurrencyCode);
        const mostUsedCategories = await Promise.all(
          (financial.categoryStats || []).map(async (c: any) => ({
            ...c,
            totalAmount: await convertCurrency(c.totalAmount || 0, displayCurrency as CurrencyCode, displayCurrency as CurrencyCode),
          }))
        );
        const monthlyTrends = await Promise.all(
          (financial.monthlyTrends || []).map(async (t: any) => ({
            ...t,
            expenses: await convertCurrency(t.expenses || 0, displayCurrency as CurrencyCode, displayCurrency as CurrencyCode),
          }))
        );
        setStats({
          userStats: data.users ? { totalUsers: data.users.total, activeUsers: data.users.active, usersByRole: [] } : (stats?.userStats || { totalUsers: 0, activeUsers: 0, usersByRole: [] }),
          financialStats: {
            totalExpenses,
            totalIncome,
            mostUsedCategories,
          },
          activityStats: {
            totalTransactions: data.activity?.totalTransactions || 0,
            recentActivity: data.activity?.recentActivity || [],
            activityByType: data.activity?.activityByType || [],
          },
          monthlyTrends: monthlyTrends.map((t: any) => ({ _id: t._id, totalExpenses: t.expenses })),
        });
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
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

  if (!stats) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Failed to load analytics data</p>
        <Button onClick={fetchAnalytics} className="mt-4">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.userStats?.totalUsers?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">
              Active users: {stats.userStats?.activeUsers?.toLocaleString() || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activityStats?.totalTransactions?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">
              Expenses and income entries
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: displayCurrency }).format(stats.financialStats?.totalExpenses || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Across all users
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: displayCurrency }).format(stats.financialStats?.totalIncome || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Across all users
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Categories */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Most Used Categories</CardTitle>
            <CardDescription>Categories with highest spending</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.financialStats?.mostUsedCategories?.slice(0, 5).map((category: { _id: string; totalAmount: number; count: number }, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    <span className="text-sm font-medium">{category._id}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: displayCurrency }).format(category.totalAmount || 0)}</div>
                    <div className="text-xs text-muted-foreground">{category.count} transactions</div>
                  </div>
                </div>
              )) || (
                <p className="text-muted-foreground text-center py-4">No category data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest user actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.activityStats?.recentActivity?.slice(0, 5).map((activity: { userId: { name: string }; action: string; entityType: string; createdAt: string }, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <div>
                      <div className="text-sm font-medium">{activity.userId?.name || 'Unknown User'}</div>
                      <div className="text-xs text-muted-foreground">{activity.action} {activity.entityType}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </div>
                </div>
              )) || (
                <p className="text-muted-foreground text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Trends</CardTitle>
          <CardDescription>Expense trends over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.monthlyTrends?.slice(0, 6).map((trend: { _id: { year: number; month: number }; totalExpenses: number }, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm font-medium">
                  {new Date(trend._id.year, trend._id.month - 1).toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </div>
                <div className="text-sm font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: displayCurrency }).format(trend.totalExpenses || 0)}</div>
              </div>
            )) || (
              <p className="text-muted-foreground text-center py-4">No trend data available</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              User Management
            </CardTitle>
            <CardDescription>Manage users and permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/admin/users">Manage Users</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Analytics
            </CardTitle>
            <CardDescription>View detailed analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/admin/analytics">View Analytics</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Settings
            </CardTitle>
            <CardDescription>Configure system settings</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/admin/settings">System Settings</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}