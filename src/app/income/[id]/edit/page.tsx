'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useRegional } from '@/components/providers/RegionalProvider';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY', 'INR', 'BRL', 'PKR'];

export default function EditIncomePage() {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const { currency: regionalCurrency } = useRegional();
  const id = (params?.id as string) || '';

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    currency: regionalCurrency || 'USD',
    source: '',
    description: '',
    category: 'other',
    date: new Date().toISOString().split('T')[0],
    isRecurring: false,
    recurrencePattern: 'monthly',
    notes: '',
  });

  useEffect(() => {
    const fetchIncome = async () => {
      try {
        const res = await fetch(`/api/income/${id}`);
        if (!res.ok) return;
        const inc = await res.json();
        setFormData({
          amount: String(inc.amount ?? ''),
          currency: inc.currency || regionalCurrency || 'USD',
          source: inc.source || '',
          description: inc.description || '',
          category: inc.category || 'other',
          date: inc.date ? new Date(inc.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          isRecurring: !!inc.isRecurring,
          recurrencePattern: inc.recurrencePattern || 'monthly',
          notes: inc.notes || '',
        });
      } catch {}
    };
    if (id) fetchIncome();
  }, [id, regionalCurrency]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData, amount: parseFloat(formData.amount) };
      const res = await fetch(`/api/income/${id}` ,{
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success('Income updated');
        router.push('/income');
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to update income');
      }
    } catch {
      toast.error('Failed to update income');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center space-x-4">
        <div>
          <h1 className="text-3xl font-bold">Edit Income</h1>
          <p className="text-muted-foreground">Update the selected income</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Income Details</CardTitle>
          <CardDescription>Modify your income information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Amount *</Label>
                <Input type="number" step="0.01" value={formData.amount} onChange={(e) => handleInputChange('amount', e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={formData.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Source *</Label>
              <Input value={formData.source} onChange={(e) => handleInputChange('source', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <Input value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Date *</Label>
              <Input type="date" value={formData.date} onChange={(e) => handleInputChange('date', e.target.value)} required />
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" asChild>
                <Link href="/income">Cancel</Link>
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


