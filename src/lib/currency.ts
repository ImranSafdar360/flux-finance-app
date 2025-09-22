// Currency conversion utilities
export const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British Pound' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar' },
  AUD: { symbol: 'A$', name: 'Australian Dollar' },
  JPY: { symbol: '¥', name: 'Japanese Yen' },
  CHF: { symbol: 'CHF', name: 'Swiss Franc' },
  CNY: { symbol: '¥', name: 'Chinese Yuan' },
  INR: { symbol: '₹', name: 'Indian Rupee' },
  BRL: { symbol: 'R$', name: 'Brazilian Real' },
  PKR: { symbol: 'Rs', name: 'Pakistani Rupee' },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export function formatCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  const currencyInfo = CURRENCIES[currency];
  const formattedAmount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return `${currencyInfo.symbol}${formattedAmount}`;
}

export async function convertCurrency(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode
): Promise<number> {
  if (fromCurrency === toCurrency) return amount;
  
  try {
    const rates = await getExchangeRates();
    const fromRate = rates[fromCurrency] || 1;
    const toRate = rates[toCurrency] || 1;
    
    // Convert to USD first, then to target currency
    const usdAmount = amount / fromRate;
    return usdAmount * toRate;
  } catch (error) {
    console.error('Error converting currency:', error);
    return amount; // Return original amount if conversion fails
  }
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCIES[currency].symbol;
}

export function getCurrencyName(currency: CurrencyCode): string {
  return CURRENCIES[currency].name;
}

// Exchange rate API integration
let cachedRates: Record<string, number> | null = null;
let cachedAtMs: number | null = null;
const RATES_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export async function getExchangeRates(): Promise<Record<string, number>> {
  // Serve from cache if fresh
  if (cachedRates && cachedAtMs && Date.now() - cachedAtMs < RATES_TTL_MS) {
    return cachedRates;
  }

  const fallback: Record<string, number> = {
    USD: 1,
    EUR: 0.85,
    GBP: 0.73,
    CAD: 1.25,
    AUD: 1.35,
    JPY: 110,
    CHF: 0.92,
    CNY: 6.45,
    INR: 74.5,
    BRL: 5.2,
    PKR: 165,
  };

  try {
    const apiKey = process.env.EXCHANGE_RATE_API_KEY;
    if (!apiKey) {
      // No API key → silently use fallback without error spam
      if (!cachedRates) {
        cachedRates = fallback;
        cachedAtMs = Date.now();
      }
      return cachedRates;
    }

    const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/USD`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      // Cache hints for browsers/edge where applicable
      next: { revalidate: RATES_TTL_MS / 1000 },
    } as any);

    if (!response.ok) {
      // Network or API error → fallback
      if (!cachedRates) {
        cachedRates = fallback;
        cachedAtMs = Date.now();
      }
      return cachedRates;
    }

    const data = await response.json();
    if (data && data.result === 'success' && data.conversion_rates) {
      cachedRates = data.conversion_rates as Record<string, number>;
      cachedAtMs = Date.now();
      return cachedRates;
    }

    // Unexpected payload → fallback
    if (!cachedRates) {
      cachedRates = fallback;
      cachedAtMs = Date.now();
    }
    return cachedRates;
  } catch {
    // Hard failure → fallback
    if (!cachedRates) {
      cachedRates = fallback;
      cachedAtMs = Date.now();
    }
    return cachedRates;
  }
}
