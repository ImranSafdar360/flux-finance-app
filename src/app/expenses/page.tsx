'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Calendar,
  DollarSign,
  Tag
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { formatDateInTimezone } from '@/lib/utils';
import { convertCurrency, type CurrencyCode } from '@/lib/currency';
import { useRegional } from '@/components/providers/RegionalProvider';

interface Expense {
  _id: string;
  amount: number;
  currency: string;
  description: string;
  category: {
    _id?: string;
    name?: string;
    color?: string;
    icon?: string;
  } | string;
  tags: string[];
  paymentMethod: string;
  date: string;
  isRecurring: boolean;
}

interface Category {
  _id: string;
  name: string;
  color: string;
  icon: string;
}

export default function ExpensesPage() {
  const { data: session } = useSession();
  const { currency: regionalCurrency, timezone } = useRegional();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('all');
  const [displayCurrency, setDisplayCurrency] = useState<string>('USD');

  useEffect(() => {
    fetchExpenses();
    fetchCategories();
  }, []);

  useEffect(() => {
    setDisplayCurrency(regionalCurrency || 'USD');
  }, [regionalCurrency]);

  const fetchExpenses = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedPaymentMethod && selectedPaymentMethod !== 'all') params.append('paymentMethod', selectedPaymentMethod);
      
      const response = await fetch(`/api/expenses?${params}`);
      if (response.ok) {
        const data = await response.json();
        const items = Array.isArray(data) ? data : (Array.isArray(data?.expenses) ? data.expenses : []);
        setExpenses(items as Expense[]);
      }
    } catch (error) {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const deleteExpense = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setExpenses(expenses.filter(expense => expense._id !== id));
        toast.success('Expense deleted successfully');
      } else {
        toast.error('Failed to delete expense');
      }
    } catch (error) {
      toast.error('Failed to delete expense');
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [searchTerm, selectedCategory, selectedPaymentMethod]);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const [convertedAmounts, setConvertedAmounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const run = async () => {
      const map: Record<string, number> = {};
      for (const exp of expenses) {
        try {
          map[exp._id] = await convertCurrency(exp.amount, exp.currency as CurrencyCode, displayCurrency as CurrencyCode);
        } catch {
          map[exp._id] = exp.amount;
        }
      }
      setConvertedAmounts(map);
    };
    run();
  }, [expenses, displayCurrency]);

  const formatDate = (dateString: string) => {
    return formatDateInTimezone(dateString, timezone || session?.user?.timezone || 'UTC');
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return '💵';
      case 'card': return '💳';
      case 'bank_transfer': return '🏦';
      case 'digital_wallet': return '📱';
      default: return '💰';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Expenses</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and track your expenses
          </p>
          <p className="text-xs text-muted-foreground mt-1">Displaying amounts in {displayCurrency}</p>
        </div>
        <Button asChild>
          <Link href="/expenses/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search expenses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Method</label>
              <Select value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="All methods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All methods</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="digital_wallet">Digital Wallet</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expenses List */}
      <div className="space-y-4">
        {expenses.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <DollarSign className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No expenses found</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start tracking your expenses by adding your first expense.
              </p>
              <Button asChild>
                <Link href="/expenses/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Expense
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          expenses.map((expense) => (
            <Card key={expense._id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: typeof expense.category === 'object' ? (expense.category.color || '#6366F1') : '#6366F1' }}
                    >
                      {typeof expense.category === 'object' ? (expense.category.icon || '🏷️') : '🏷️'}
                    </div>
                    <div>
                      <h3 className="font-semibold">{expense.description}</h3>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Badge variant="secondary" style={{ backgroundColor: `${typeof expense.category === 'object' ? (expense.category.color || '#6366F120') : '#6366F120'}`, color: `${typeof expense.category === 'object' ? (expense.category.color || '#6366F1') : '#6366F1'}` }}>
                          {typeof expense.category === 'object' ? (expense.category.name || 'Uncategorized') : expense.category}
                        </Badge>
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          {formatDate(expense.date)}
                        </span>
                        <span className="flex items-center">
                          {getPaymentMethodIcon(expense.paymentMethod)}
                          {expense.paymentMethod.replace('_', ' ')}
                        </span>
                        {expense.isRecurring && (
                          <Badge variant="outline">Recurring</Badge>
                        )}
                      </div>
                      {expense.tags.length > 0 && (
                        <div className="flex items-center space-x-1 mt-1">
                          <Tag className="h-3 w-3 text-muted-foreground" />
                          {expense.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-red-600">
                        {formatCurrency(convertedAmounts[expense._id] ?? expense.amount, displayCurrency)}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/expenses/${expense._id}/edit`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteExpense(expense._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
