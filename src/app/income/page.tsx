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
  Edit, 
  Trash2, 
  TrendingUp,
  DollarSign,
  Calendar,
  FileText
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { formatDateInTimezone } from '@/lib/utils';
import { convertCurrency, type CurrencyCode } from '@/lib/currency';
import { useRegional } from '@/components/providers/RegionalProvider';

interface Income {
  _id: string;
  amount: number;
  currency: string;
  source: string;
  date: string;
  isRecurring: boolean;
  recurrencePattern?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export default function IncomePage() {
  const { data: session } = useSession();
  const { currency: regionalCurrency, timezone } = useRegional();
  const [income, setIncome] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSource, setSelectedSource] = useState('all');
  const [selectedCurrency, setSelectedCurrency] = useState('all');
  const [displayCurrency, setDisplayCurrency] = useState<string>('USD');
  const [convertedAmounts, setConvertedAmounts] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchIncome();
  }, []);

  useEffect(() => {
    setDisplayCurrency(regionalCurrency || 'USD');
  }, [regionalCurrency]);

  useEffect(() => {
    fetchIncome();
  }, [searchTerm, selectedSource, selectedCurrency]);

  const fetchIncome = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedSource && selectedSource !== 'all') params.append('source', selectedSource);
      if (selectedCurrency && selectedCurrency !== 'all') params.append('currency', selectedCurrency);
      
      const response = await fetch(`/api/income?${params}`);
      if (response.ok) {
        const data = await response.json();
        setIncome(Array.isArray(data) ? data : []);
      } else {
        toast.error('Failed to fetch income');
      }
    } catch (error) {
      console.error('Error fetching income:', error);
      toast.error('Failed to fetch income');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteIncome = async (incomeId: string, source: string) => {
    if (!confirm(`Are you sure you want to delete income from "${source}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/income/${incomeId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Income deleted successfully');
        fetchIncome();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete income');
      }
    } catch (error) {
      console.error('Error deleting income:', error);
      toast.error('Failed to delete income');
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

  const getUniqueSources = () => {
    const sources = income.map(item => item.source);
    return [...new Set(sources)];
  };

  const getUniqueCurrencies = () => {
    const currencies = income.map(item => item.currency);
    return [...new Set(currencies)];
  };

  const [totalIncomeConverted, setTotalIncomeConverted] = useState<number>(0);

  useEffect(() => {
    const run = async () => {
      try {
        const sums = await Promise.all(
          income.map(async (item) => {
            const converted = await convertCurrency(item.amount, item.currency as CurrencyCode, displayCurrency as CurrencyCode);
            return converted;
          })
        );
        setTotalIncomeConverted(sums.reduce((a, b) => a + b, 0));
      } catch {
        setTotalIncomeConverted(income.reduce((sum, item) => sum + item.amount, 0));
      }
    };
    run();
  }, [income, displayCurrency]);

  useEffect(() => {
    const run = async () => {
      const map: Record<string, number> = {};
      for (const item of income) {
        try {
          map[item._id] = await convertCurrency(item.amount, item.currency as CurrencyCode, displayCurrency as CurrencyCode);
        } catch {
          map[item._id] = item.amount;
        }
      }
      setConvertedAmounts(map);
    };
    run();
  }, [income, displayCurrency]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Income Management</h1>
          <p className="text-muted-foreground">
            Track and manage your income sources
          </p>
          <p className="text-xs text-muted-foreground mt-1">Displaying amounts in {displayCurrency}</p>
        </div>
        <Button asChild>
          <Link href="/income/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Income
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalIncomeConverted, displayCurrency)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {income.length} entries
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Income Sources</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {getUniqueSources().length}
            </div>
            <p className="text-xs text-muted-foreground">
              Unique sources
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recurring Income</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {income.filter(item => item.isRecurring).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Recurring entries
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search income..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Source</label>
              <Select value={selectedSource} onValueChange={setSelectedSource}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sources</SelectItem>
                  {getUniqueSources().map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Currency</label>
              <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="All currencies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All currencies</SelectItem>
                  {getUniqueCurrencies().map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Income List */}
      <div className="space-y-4">
        {income.length > 0 ? (
          income.map((item) => (
            <Card key={item._id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium">{item.source}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(item.date)}
                        {item.isRecurring && (
                          <Badge variant="secondary" className="ml-2">
                            {item.recurrencePattern}
                          </Badge>
                        )}
                      </div>
                      {item.notes && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {item.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">
                        {formatCurrency(convertedAmounts[item._id] ?? item.amount, displayCurrency)}
                      </div>
                      {/* <div className="text-sm text-muted-foreground">{formatCurrency(displayCurrency)}</div> */}
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/income/${item._id}/edit`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteIncome(item._id, item.source)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No income entries</h3>
              <p className="text-muted-foreground mb-4">
                Start tracking your income by adding your first entry.
              </p>
              <Button asChild>
                <Link href="/income/new">Add Income</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
