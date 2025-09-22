'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useRegional } from '@/components/providers/RegionalProvider';

interface Category {
  _id: string;
  name: string;
  color: string;
  icon: string;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY', 'INR', 'BRL', 'PKR'];

export default function EditExpensePage() {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const { currency: regionalCurrency } = useRegional();
  const id = (params?.id as string) || '';

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    amount: '',
    currency: regionalCurrency || 'USD',
    description: '',
    category: '',
    tags: '',
    paymentMethod: '',
    date: new Date().toISOString().split('T')[0],
    isRecurring: false,
    recurringPattern: {
      frequency: 'monthly',
      interval: 1,
      endDate: '',
    },
    location: {
      name: '',
    },
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchExpense = async () => {
      try {
        const res = await fetch(`/api/expenses/${id}`);
        if (!res.ok) return;
        const exp = await res.json();
        setFormData({
          amount: String(exp.amount ?? ''),
          currency: exp.currency || regionalCurrency || 'USD',
          description: exp.description || '',
          category: typeof exp.category === 'object' ? (exp.category?._id || '') : (exp.category || ''),
          tags: (exp.tags || []).join(', '),
          paymentMethod: exp.paymentMethod || '',
          date: exp.date ? new Date(exp.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          isRecurring: !!exp.isRecurring,
          recurringPattern: {
            frequency: exp.recurringPattern?.frequency || 'monthly',
            interval: exp.recurringPattern?.interval || 1,
            endDate: exp.recurringPattern?.endDate ? new Date(exp.recurringPattern.endDate).toISOString().split('T')[0] : '',
          },
          location: {
            name: exp.location?.name || '',
          },
        });
      } catch (e) {
        // ignore
      }
    };
    if (id) fetchExpense();
  }, [id, regionalCurrency]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch {
      toast.error('Failed to fetch categories');
    }
  };

  const handleInputChange = (field: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNestedInputChange = (parent: string, field: string, value: unknown) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...(prev[parent as keyof typeof prev] as Record<string, unknown>),
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = {
        ...formData,
        amount: parseFloat(formData.amount),
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        recurringPattern: formData.isRecurring ? formData.recurringPattern : undefined,
        location: formData.location.name ? formData.location : undefined,
      };
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success('Expense updated');
        router.push('/expenses');
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to update expense');
      }
    } catch {
      toast.error('Failed to update expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto py-6 space-y-6">
      <div className="flex items-center space-x-4">
        <div>
          <h1 className="text-3xl font-bold">Edit Expense</h1>
          <p className="text-muted-foreground">Update the selected expense</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense Details</CardTitle>
          <CardDescription>Modify your expense information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount *</Label>
                <Input id="amount" type="number" step="0.01" value={formData.amount} onChange={(e) => handleInputChange('amount', e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={formData.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Input id="description" value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} required />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        <div className="flex items-center space-x-2">
                          <span style={{ color: category.color }}>{category.icon}</span>
                          <span>{category.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method *</Label>
                <Select value={formData.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="digital_wallet">Digital Wallet</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input id="date" type="date" value={formData.date} onChange={(e) => handleInputChange('date', e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input id="tags" placeholder="Enter tags separated by commas" value={formData.tags} onChange={(e) => handleInputChange('tags', e.target.value)} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="isRecurring" checked={formData.isRecurring} onCheckedChange={(checked) => handleInputChange('isRecurring', checked)} />
                <Label htmlFor="isRecurring">This is a recurring expense</Label>
              </div>
              {formData.isRecurring && (
                <div className="grid gap-4 md:grid-cols-3 pl-6">
                  <div className="space-y-2">
                    <Label>Frequency</Label>
                    <Select value={formData.recurringPattern.frequency} onValueChange={(value) => handleNestedInputChange('recurringPattern', 'frequency', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Interval</Label>
                    <Input type="number" min="1" value={formData.recurringPattern.interval} onChange={(e) => handleNestedInputChange('recurringPattern', 'interval', parseInt(e.target.value))} />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date (Optional)</Label>
                    <Input type="date" value={formData.recurringPattern.endDate} onChange={(e) => handleNestedInputChange('recurringPattern', 'endDate', e.target.value)} />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" asChild>
                <Link href="/expenses">Cancel</Link>
              </Button>
              <Button type="submit" disabled={loading}>
                <Save className="mr-2 h-4 w-4" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}


