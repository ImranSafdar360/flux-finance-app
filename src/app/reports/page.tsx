'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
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
import { useSession } from 'next-auth/react';
import { useRegional } from '@/components/providers/RegionalProvider';
import { formatDateInTimezone } from '@/lib/utils';
import { convertCurrency, type CurrencyCode } from '@/lib/currency';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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
  const { data: session } = useSession();
  const { currency: regionalCurrency } = useRegional();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');
  const [displayCurrency, setDisplayCurrency] = useState<string>('USD');
  const [expItems, setExpItems] = useState<Array<{ description: string; amount: number; category: string; date: string }>>([]);
  const [incItems, setIncItems] = useState<Array<{ source: string; amount: number; date: string }>>([]);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'doc' | 'csv'>('pdf');
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeCategories, setIncludeCategories] = useState(true);
  const [includeSources, setIncludeSources] = useState(true);
  const [includeTopExpenses, setIncludeTopExpenses] = useState(true);
  const [includeTransactions, setIncludeTransactions] = useState(false);
  const [includeCharts, setIncludeCharts] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, [timeRange, displayCurrency]);

  useEffect(() => {
    setDisplayCurrency(regionalCurrency || 'USD');
  }, [regionalCurrency]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      // Fetch expenses
      const expensesResponse = await fetch(`/api/expenses?limit=1000`);
      const expensesJson = expensesResponse.ok ? await expensesResponse.json() : [];
      const expenses = Array.isArray(expensesJson) ? expensesJson : (Array.isArray(expensesJson?.expenses) ? expensesJson.expenses : []);

      // Fetch income
      const incomeResponse = await fetch(`/api/income`);
      const income = incomeResponse.ok ? await incomeResponse.json() : [];

      // Calculate totals
      // Convert totals to display currency
      let totalExpenses = 0;
      const convertedExpenses: Array<{ description: string; amount: number; category: string; date: string }> = [];
      for (const e of expenses) {
        const conv = await convertCurrency(e.amount, (e.currency || displayCurrency) as CurrencyCode, displayCurrency as CurrencyCode);
        totalExpenses += conv;
        convertedExpenses.push({
          description: e.description,
          amount: conv,
          category: typeof e.category === 'object' ? (e.category?.name || 'Other') : (e.category || 'Other'),
          date: e.date,
        });
      }
      let totalIncome = 0;
      const convertedIncome: Array<{ source: string; amount: number; date: string }> = [];
      for (const inc of income) {
        const conv = await convertCurrency(inc.amount, (inc.currency || displayCurrency) as CurrencyCode, displayCurrency as CurrencyCode);
        totalIncome += conv;
        convertedIncome.push({ source: inc.source, amount: conv, date: inc.date });
      }
      const balance = totalIncome - totalExpenses;

      // Category breakdown (convert each expense to display currency before summing)
      const categoryMap = new Map<string, { amount: number; count: number }>();
      for (const expense of expenses as any[]) {
        const category = typeof expense.category === 'object' ? (expense.category?.name || 'Other') : (expense.category || 'Other');
        const converted = await convertCurrency(expense.amount || 0, (expense.currency || 'USD') as CurrencyCode, displayCurrency as CurrencyCode);
        const existing = categoryMap.get(category) || { amount: 0, count: 0 };
        categoryMap.set(category, {
          amount: existing.amount + converted,
          count: existing.count + 1,
        });
      }

      const categoryBreakdown = Array.from(categoryMap.entries())
        .map(([category, data]) => ({
          category,
          amount: data.amount,
          percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
          count: data.count,
        }))
        .sort((a, b) => b.amount - a.amount);

      // Income sources breakdown (converted)
      const sourceMap = new Map<string, { amount: number; count: number }>();
      for (const inc of income as any[]) {
        const converted = await convertCurrency(inc.amount || 0, (inc.currency || 'USD') as CurrencyCode, displayCurrency as CurrencyCode);
        const existing = sourceMap.get(inc.source) || { amount: 0, count: 0 };
        sourceMap.set(inc.source, {
          amount: existing.amount + converted,
          count: existing.count + 1,
        });
      }

      const incomeSources = Array.from(sourceMap.entries())
        .map(([source, data]) => ({
          source,
          amount: data.amount,
          percentage: totalIncome > 0 ? (data.amount / totalIncome) * 100 : 0,
          count: data.count,
        }))
        .sort((a, b) => b.amount - a.amount);

      // Top expenses
      const topExpenses = (await Promise.all(
        (expenses as any[])
          .map(async (expense) => ({
            ...expense,
            converted: await convertCurrency(expense.amount || 0, (expense.currency || 'USD') as CurrencyCode, displayCurrency as CurrencyCode),
          }))
      ))
        .sort((a, b) => b.converted - a.converted)
        .slice(0, 10)
        .map((expense) => ({
          description: expense.description,
          amount: expense.converted,
          category: typeof expense.category === 'object' ? (expense.category?.name || 'Other') : expense.category,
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
      setExpItems(convertedExpenses);
      setIncItems(convertedIncome);
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const exportAsText = async () => {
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

  const exportAsCSV = async () => {
    try {
      const rows: string[] = [];
      rows.push('Section,Column 1,Column 2,Column 3,Column 4');
      if (includeSummary) {
        rows.push(`Summary,Total Income,${reportData?.totalIncome || 0},,`);
        rows.push(`Summary,Total Expenses,${reportData?.totalExpenses || 0},,`);
        rows.push(`Summary,Balance,${reportData?.balance || 0},,`);
      }
      if (includeCategories) {
        rows.push('Expense Categories,Category,Amount,Percent,');
        reportData?.categoryBreakdown.forEach((c) => rows.push(`Expense Categories,${c.category},${c.amount},${c.percentage.toFixed(1)}%,`));
      }
      if (includeSources) {
        rows.push('Income Sources,Source,Amount,Percent,');
        reportData?.incomeSources.forEach((s) => rows.push(`Income Sources,${s.source},${s.amount},${s.percentage.toFixed(1)}%,`));
      }
      if (includeTopExpenses) {
        rows.push('Top Expenses,Description,Category,Date,Amount');
        reportData?.topExpenses.forEach((e) => rows.push(`Top Expenses,${e.description},${e.category},${new Date(e.date).toLocaleDateString()},${e.amount}`));
      }
      if (includeTransactions) {
        rows.push('All Expenses,Description,Category,Date,Amount');
        expItems.forEach(e=>rows.push(`All Expenses,${e.description},${e.category},${new Date(e.date).toLocaleDateString()},-${e.amount}`));
        rows.push('All Income,Source,,Date,Amount');
        incItems.forEach(i=>rows.push(`All Income,${i.source},,${new Date(i.date).toLocaleDateString()},${i.amount}`));
      }
      const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('CSV exported');
    } catch (e) { toast.error('Failed to export CSV'); }
  };

  const exportAsDoc = async () => {
    try {
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Report</title>
      <style>
      body{font-family:Arial,sans-serif}
      h1{margin:0 0 8px 0}
      h2{margin:16px 0 8px}
      table{width:100%;border-collapse:collapse;margin-bottom:12px}
      th,td{border:1px solid #ccc;padding:6px;font-size:12px;text-align:left}
      .brand{background:#312e81;color:#fff;padding:8px 12px;margin-bottom:8px}
      </style></head><body>
      <div class="brand">FluxFinance</div>
      <h1>Financial Report</h1>
      <p>Generated: ${new Date().toLocaleDateString()}</p>
      ${includeSummary ? (`<h2>Summary</h2>
      <table><tbody>
        <tr><th>Total Income</th><td>${reportData?.totalIncome}</td></tr>
        <tr><th>Total Expenses</th><td>${reportData?.totalExpenses}</td></tr>
        <tr><th>Balance</th><td>${reportData?.balance}</td></tr>
      </tbody></table>`) : ''}
      ${includeCategories ? (`<h2>Expense Categories</h2>
      <table><thead><tr><th>Category</th><th>Amount (${displayCurrency})</th><th>% of Total</th></tr></thead><tbody>
      ${(reportData?.categoryBreakdown||[]).map(c=>`<tr><td>${c.category}</td><td>${c.amount}</td><td>${c.percentage.toFixed(1)}%</td></tr>`).join('')}
      </tbody></table>`) : ''}
      ${includeSources ? (`<h2>Income Sources</h2>
      <table><thead><tr><th>Source</th><th>Amount (${displayCurrency})</th><th>% of Income</th></tr></thead><tbody>
      ${(reportData?.incomeSources||[]).map(s=>`<tr><td>${s.source}</td><td>${s.amount}</td><td>${s.percentage.toFixed(1)}%</td></tr>`).join('')}
      </tbody></table>`) : ''}
      ${includeTopExpenses ? (`<h2>Top Expenses</h2>
      <table><thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Amount (${displayCurrency})</th></tr></thead><tbody>
      ${(reportData?.topExpenses||[]).map(e=>`<tr><td>${e.description}</td><td>${e.category}</td><td>${new Date(e.date).toLocaleDateString()}</td><td>${e.amount}</td></tr>`).join('')}
      </tbody></table>`) : ''}
      ${includeTransactions ? (`<h2>All Transactions</h2>
      <h3>Expenses</h3>
      <table><thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Amount (${displayCurrency})</th></tr></thead><tbody>
      ${expItems.map(e=>`<tr><td>${e.description}</td><td>${e.category}</td><td>${new Date(e.date).toLocaleDateString()}</td><td>-${e.amount}</td></tr>`).join('')}
      </tbody></table>
      <h3>Income</h3>
      <table><thead><tr><th>Source</th><th>Date</th><th>Amount (${displayCurrency})</th></tr></thead><tbody>
      ${incItems.map(i=>`<tr><td>${i.source}</td><td>${new Date(i.date).toLocaleDateString()}</td><td>${i.amount}</td></tr>`).join('')}
      </tbody></table>`) : ''}
      </body></html>`;
      const blob = new Blob([html], { type: 'application/msword' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-report-${new Date().toISOString().split('T')[0]}.doc`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('DOC exported');
    } catch (e) { toast.error('Failed to export DOC'); }
  };

  const exportAsPDF = async () => {
    try {
      const jsPDFModule: any = await import('jspdf');
      const doc = new jsPDFModule.jsPDF({ unit: 'pt', format: 'a4' });
      let y = 40;
      // Brand header
      const pageW = doc.internal.pageSize.getWidth();
      doc.setFillColor(49, 46, 129); // indigo-900
      doc.rect(0, 0, pageW, 32, 'F');
      doc.setTextColor(255,255,255);
      doc.setFontSize(14);
      doc.text('FluxFinance', 40, 20);
      doc.setTextColor(0,0,0);
      y = 52;
      doc.setFontSize(18);
      doc.text('Financial Report', 40, y); y += 12;
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 40, y); y += 16;
      if (includeSummary) {
        doc.setFontSize(12); doc.text('Summary', 40, y); y += 12; doc.setFontSize(10);
        doc.text(`Total Income: ${reportData?.totalIncome}`, 40, y); y += 12;
        doc.text(`Total Expenses: ${reportData?.totalExpenses}`, 40, y); y += 12;
        doc.text(`Balance: ${reportData?.balance}`, 40, y); y += 16;
      }
      const drawTable = (title: string, headers: string[], rows: string[][]) => {
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const margin = 40;
        const colW = (pageW - margin * 2) / headers.length;
        const rowH = 18;
        doc.setFontSize(12);
        doc.text(title, margin, y);
        y += 10;
        doc.setFontSize(9);
        // Header background
        if (y + rowH > pageH - margin) { doc.addPage(); y = margin; }
        doc.setFillColor(245, 245, 245);
        doc.rect(margin, y, colW * headers.length, rowH, 'F');
        headers.forEach((h, i) => {
          doc.rect(margin + i * colW, y, colW, rowH);
          doc.text(String(h), margin + i * colW + 4, y + 12);
        });
        y += rowH;
        rows.forEach((r) => {
          if (y + rowH > pageH - margin) { doc.addPage(); y = margin; }
          r.forEach((cell, i) => {
            doc.rect(margin + i * colW, y, colW, rowH);
            const txt = String(cell);
            // right-align last numeric column
            if (/^-?\d+(\.\d+)?%?$/.test(txt) && i === headers.length - 1) {
              const textW = doc.getTextWidth(txt);
              doc.text(txt, margin + (i + 1) * colW - 4 - textW, y + 12);
            } else {
              doc.text(txt, margin + i * colW + 4, y + 12);
            }
          });
          y += rowH;
        });
        y += 8;
      };
      const drawBars = (title: string, items: Array<{ label: string; value: number; percent: number }>) => {
        doc.setFontSize(12); doc.text(title, 40, y); y += 12; doc.setFontSize(9);
        const maxW = pageW - 160; // padding and labels
        items.slice(0, 10).forEach(it => {
          if (y > doc.internal.pageSize.getHeight() - 40) { doc.addPage(); y = 40; }
          doc.text(it.label, 40, y);
          const barW = Math.max(4, Math.min(maxW, (it.percent / 100) * maxW));
          doc.setFillColor(99, 102, 241); // indigo-500
          doc.rect(140, y - 6, barW, 8, 'F');
          doc.setTextColor(100);
          doc.text(`${it.percent.toFixed(1)}%`, 140 + barW + 6, y);
          doc.setTextColor(0);
          y += 14;
        });
        y += 6;
      };
      if (includeCategories) {
        drawTable('Expense Categories', ['Category', `Amount (${displayCurrency})`, '% of Total'], (reportData?.categoryBreakdown||[]).map(c=>[c.category, String(c.amount), `${c.percentage.toFixed(1)}%`]));
        if (includeCharts) {
          drawBars('Expense Categories (chart)', (reportData?.categoryBreakdown||[]).map(c=>({ label: c.category, value: c.amount, percent: c.percentage })));
        }
      }
      if (includeSources) {
        drawTable('Income Sources', ['Source', `Amount (${displayCurrency})`, '% of Income'], (reportData?.incomeSources||[]).map(s=>[s.source, String(s.amount), `${s.percentage.toFixed(1)}%`]));
        if (includeCharts) {
          drawBars('Income Sources (chart)', (reportData?.incomeSources||[]).map(s=>({ label: s.source, value: s.amount, percent: s.percentage })));
        }
      }
      if (includeTopExpenses) {
        drawTable('Top Expenses', ['Description','Category','Date',`Amount (${displayCurrency})`], (reportData?.topExpenses||[]).map(e=>[e.description, e.category, new Date(e.date).toLocaleDateString(), String(e.amount)]));
      }
      if (includeTransactions) {
        drawTable('Expenses', ['Description','Category','Date',`Amount (${displayCurrency})`], expItems.map(e=>[e.description, e.category, new Date(e.date).toLocaleDateString(), `-${e.amount}`]));
        drawTable('Income', ['Source','Date',`Amount (${displayCurrency})`], incItems.map(i=>[i.source, new Date(i.date).toLocaleDateString(), String(i.amount)]));
      }
      doc.save(`expense-report-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded');
    } catch (e) { toast.error('Failed to export PDF'); }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: displayCurrency,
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
    <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">FluxFinance Reports</h1>
          <p className="text-muted-foreground">
            Comprehensive insights into your financial activity
          </p>
          <p className="text-xs text-muted-foreground mt-1">Displaying amounts in {displayCurrency}</p>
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export as</DropdownMenuLabel>
              <DropdownMenuItem onClick={exportAsPDF}>PDF</DropdownMenuItem>
              <DropdownMenuItem onClick={exportAsDoc}>DOC</DropdownMenuItem>
              <DropdownMenuItem onClick={exportAsCSV}>CSV</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={exportAsText}>Plain text</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Dialog open={exportOpen} onOpenChange={setExportOpen}>
            <DialogTrigger asChild>
              <Button variant="default">Advanced</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Export options</DialogTitle>
              </DialogHeader>
              <div className="grid gap-3">
                <div className="grid gap-2">
                  <Label>Format</Label>
                  <Select value={exportFormat} onValueChange={(v:any)=>setExportFormat(v)}>
                    <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="doc">DOC</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Include</Label>
                  <div className="flex items-center gap-2"><Checkbox checked={includeSummary} onCheckedChange={(c)=>setIncludeSummary(!!c)} id="sum" /><Label htmlFor="sum">Summary</Label></div>
                  <div className="flex items-center gap-2"><Checkbox checked={includeCategories} onCheckedChange={(c)=>setIncludeCategories(!!c)} id="cat" /><Label htmlFor="cat">Expense categories</Label></div>
                  <div className="flex items-center gap-2"><Checkbox checked={includeSources} onCheckedChange={(c)=>setIncludeSources(!!c)} id="src" /><Label htmlFor="src">Income sources</Label></div>
                  <div className="flex items-center gap-2"><Checkbox checked={includeTopExpenses} onCheckedChange={(c)=>setIncludeTopExpenses(!!c)} id="top" /><Label htmlFor="top">Top expenses</Label></div>
                  <div className="flex items-center gap-2"><Checkbox checked={includeTransactions} onCheckedChange={(c)=>setIncludeTransactions(!!c)} id="tx" /><Label htmlFor="tx">All transactions</Label></div>
                  <div className="flex items-center gap-2"><Checkbox checked={includeCharts} onCheckedChange={(c)=>setIncludeCharts(!!c)} id="charts" /><Label htmlFor="charts">Add charts</Label></div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={()=>setExportOpen(false)}>Cancel</Button>
                  <Button onClick={()=>{
                    setExportOpen(false);
                    if (exportFormat==='pdf') exportAsPDF();
                    else if (exportFormat==='doc') exportAsDoc();
                    else exportAsCSV();
                  }}>Export</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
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
