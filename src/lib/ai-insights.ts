// AI-powered insights for expense tracking using Google Gemini
export interface Insight {
  type: 'warning' | 'suggestion' | 'achievement' | 'trend';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  actionable?: boolean;
  actionText?: string;
  actionUrl?: string;
}

export interface ExpenseData {
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface IncomeData {
  amount: number;
  source: string;
  date: string;
}

export interface BudgetData {
  name: string;
  amount: number;
  spent: number;
  period: string;
  category?: string;
}

export function generateInsights(
  expenses: ExpenseData[],
  income: IncomeData[],
  budgets: BudgetData[]
): Insight[] {
  const insights: Insight[] = [];

  // Calculate totals
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalIncome = income.reduce((sum, inc) => sum + inc.amount, 0);
  const balance = totalIncome - totalExpenses;

  // Balance insights
  if (balance < 0) {
    insights.push({
      type: 'warning',
      title: 'Negative Balance Alert',
      description: `Your expenses exceed your income by ${Math.abs(balance).toFixed(2)}. Consider reducing spending or increasing income.`,
      severity: 'high',
      actionable: true,
      actionText: 'Review Expenses',
      actionUrl: '/expenses',
    });
  } else if (balance > totalIncome * 0.2) {
    insights.push({
      type: 'achievement',
      title: 'Great Savings Rate!',
      description: `You're saving ${((balance / totalIncome) * 100).toFixed(1)}% of your income. Keep up the excellent work!`,
      severity: 'low',
    });
  }

  // Category spending analysis
  const categorySpending = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const topCategory = Object.entries(categorySpending)
    .sort(([, a], [, b]) => b - a)[0];

  if (topCategory && topCategory[1] > totalExpenses * 0.4) {
    insights.push({
      type: 'suggestion',
      title: 'High Spending Category',
      description: `You're spending ${((topCategory[1] / totalExpenses) * 100).toFixed(1)}% of your expenses on ${topCategory[0]}. Consider if this aligns with your financial goals.`,
      severity: 'medium',
      actionable: true,
      actionText: 'View Category Details',
      actionUrl: '/expenses?category=' + encodeURIComponent(topCategory[0]),
    });
  }

  // Budget insights
  budgets.forEach(budget => {
    const percentageUsed = (budget.spent / budget.amount) * 100;
    
    if (percentageUsed > 100) {
      insights.push({
        type: 'warning',
        title: 'Budget Exceeded',
        description: `You've exceeded your ${budget.name} budget by ${(budget.spent - budget.amount).toFixed(2)}.`,
        severity: 'high',
        actionable: true,
        actionText: 'Review Budget',
        actionUrl: '/budgets',
      });
    } else if (percentageUsed > 80) {
      insights.push({
        type: 'warning',
        title: 'Budget Warning',
        description: `You've used ${percentageUsed.toFixed(1)}% of your ${budget.name} budget.`,
        severity: 'medium',
        actionable: true,
        actionText: 'View Budget',
        actionUrl: '/budgets',
      });
    }
  });

  // Monthly trend analysis
  const monthlyExpenses = expenses.reduce((acc, expense) => {
    const month = new Date(expense.date).toISOString().slice(0, 7);
    acc[month] = (acc[month] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const monthlyValues = Object.values(monthlyExpenses);
  if (monthlyValues.length >= 2) {
    const latestMonth = monthlyValues[monthlyValues.length - 1];
    const previousMonth = monthlyValues[monthlyValues.length - 2];
    const change = ((latestMonth - previousMonth) / previousMonth) * 100;

    if (change > 20) {
      insights.push({
        type: 'warning',
        title: 'Spending Increase',
        description: `Your spending increased by ${change.toFixed(1)}% compared to last month.`,
        severity: 'medium',
        actionable: true,
        actionText: 'Analyze Trends',
        actionUrl: '/reports',
      });
    } else if (change < -20) {
      insights.push({
        type: 'achievement',
        title: 'Spending Decrease',
        description: `Great job! Your spending decreased by ${Math.abs(change).toFixed(1)}% compared to last month.`,
        severity: 'low',
      });
    }
  }

  // Income consistency
  if (income.length > 1) {
    const incomeValues = income.map(inc => inc.amount);
    const avgIncome = incomeValues.reduce((sum, val) => sum + val, 0) / incomeValues.length;
    const incomeVariance = incomeValues.reduce((sum, val) => sum + Math.pow(val - avgIncome, 2), 0) / incomeValues.length;
    const incomeStdDev = Math.sqrt(incomeVariance);
    const coefficientOfVariation = incomeStdDev / avgIncome;

    if (coefficientOfVariation > 0.3) {
      insights.push({
        type: 'suggestion',
        title: 'Irregular Income',
        description: 'Your income varies significantly. Consider creating a more conservative budget based on your lowest income month.',
        severity: 'medium',
        actionable: true,
        actionText: 'Create Budget',
        actionUrl: '/budgets/new',
      });
    }
  }

  return insights.sort((a, b) => {
    const severityOrder = { high: 3, medium: 2, low: 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
}

// Generate personalized recommendations
export function generateRecommendations(
  expenses: ExpenseData[],
  income: IncomeData[],
  budgets: BudgetData[]
): string[] {
  const recommendations: string[] = [];
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalIncome = income.reduce((sum, inc) => sum + inc.amount, 0);

  // 50/30/20 rule recommendation
  const needs = totalExpenses * 0.5;
  const wants = totalExpenses * 0.3;
  const savings = totalIncome * 0.2;

  if (totalExpenses > totalIncome * 0.8) {
    recommendations.push('Consider following the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings.');
  }

  // Category-specific recommendations
  const categorySpending = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  if (categorySpending['Food & Dining'] > totalExpenses * 0.3) {
    recommendations.push('Consider meal planning to reduce food expenses. Cooking at home can save significant money.');
  }

  if (categorySpending['Entertainment'] > totalExpenses * 0.2) {
    recommendations.push('Look for free or low-cost entertainment options like local events, libraries, or outdoor activities.');
  }

  // Budget recommendations
  if (budgets.length === 0) {
    recommendations.push('Create budgets for your main expense categories to better control your spending.');
  }

  return recommendations;
}
