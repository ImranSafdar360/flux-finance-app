// Google Gemini AI integration for expense insights
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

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

export interface AIInsight {
  type: 'warning' | 'suggestion' | 'achievement' | 'trend';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  actionable?: boolean;
  actionText?: string;
  actionUrl?: string;
}

export async function generateAIInsights(
  expenses: ExpenseData[],
  income: IncomeData[],
  budgets: BudgetData[]
): Promise<AIInsight[]> {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('Gemini API key not configured, using fallback insights');
    return generateFallbackInsights(expenses, income, budgets);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
    Analyze the following financial data and provide personalized insights and recommendations:

    EXPENSES (${expenses.length} transactions):
    ${expenses.map(e => `- ${e.description}: $${e.amount} (${e.category}) on ${e.date}`).join('\n')}

    INCOME (${income.length} transactions):
    ${income.map(i => `- ${i.source}: $${i.amount} on ${i.date}`).join('\n')}

    BUDGETS:
    ${budgets.map(b => `- ${b.name}: $${b.spent}/${b.amount} (${b.period})`).join('\n')}

    Please provide 3-5 actionable insights in JSON format with the following structure:
    [
      {
        "type": "warning|suggestion|achievement|trend",
        "title": "Brief title",
        "description": "Detailed explanation",
        "severity": "low|medium|high",
        "actionable": true/false,
        "actionText": "Action button text (if actionable)",
        "actionUrl": "URL for action (if actionable)"
      }
    ]

    Focus on:
    1. Spending patterns and trends
    2. Budget adherence and warnings
    3. Savings opportunities
    4. Financial health indicators
    5. Personalized recommendations

    Be specific and actionable. Use a friendly, encouraging tone.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Try to parse JSON from the response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    // Fallback if JSON parsing fails
    return generateFallbackInsights(expenses, income, budgets);
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return generateFallbackInsights(expenses, income, budgets);
  }
}

function generateFallbackInsights(
  expenses: ExpenseData[],
  income: IncomeData[],
  budgets: BudgetData[]
): AIInsight[] {
  const insights: AIInsight[] = [];
  
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalIncome = income.reduce((sum, inc) => sum + inc.amount, 0);
  const balance = totalIncome - totalExpenses;

  // Balance insights
  if (balance < 0) {
    insights.push({
      type: 'warning',
      title: 'Negative Balance Alert',
      description: `Your expenses exceed your income by $${Math.abs(balance).toFixed(2)}. Consider reducing spending or increasing income.`,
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

  // Budget insights
  budgets.forEach(budget => {
    const percentageUsed = (budget.spent / budget.amount) * 100;
    
    if (percentageUsed > 100) {
      insights.push({
        type: 'warning',
        title: 'Budget Exceeded',
        description: `You've exceeded your ${budget.name} budget by $${(budget.spent - budget.amount).toFixed(2)}.`,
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

  return insights;
}
