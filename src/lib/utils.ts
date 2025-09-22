import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { CURRENCIES, type CurrencyCode } from "@/lib/currency"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDateInTimezone(date: string | Date, timezone: string = 'UTC', options?: Intl.DateTimeFormatOptions) {
  try {
    const dt = typeof date === 'string' ? new Date(date) : date
    const fmt: Intl.DateTimeFormatOptions = options || {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
    return new Intl.DateTimeFormat('en-US', { timeZone: timezone, ...fmt }).format(dt)
  } catch {
    return new Date(date as any).toLocaleDateString()
  }
}

// Regional detection utilities (client-side only)
export function detectBrowserTimezone(): string {
  if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
    try {
      // @ts-ignore: resolvedOptions may include timeZone
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (typeof tz === 'string' && tz.length > 0) return tz
    } catch {}
  }
  return 'UTC'
}

function mapTimezoneToCurrency(timezone: string): CurrencyCode | null {
  const tz = timezone || ''
  // Specific mappings
  if (tz.startsWith('America/Toronto') || tz.startsWith('America/Vancouver') || tz.includes('Canada')) return 'CAD'
  if (tz.startsWith('America/Sao_Paulo') || tz.includes('Buenos_Aires') || tz.includes('Argentina')) return 'BRL'
  if (tz.startsWith('Europe/London')) return 'GBP'
  if (tz.startsWith('Europe/Zurich')) return 'CHF'
  if (tz.startsWith('Asia/Karachi')) return 'PKR'
  if (tz.startsWith('Asia/Kolkata')) return 'INR'
  if (tz.startsWith('Asia/Tokyo')) return 'JPY'
  if (tz.startsWith('Asia/Shanghai') || tz.startsWith('Asia/Chongqing') || tz.startsWith('Asia/Harbin')) return 'CNY'
  if (tz.startsWith('Australia/')) return 'AUD'

  // Region defaults
  if (tz.startsWith('Europe/')) return 'EUR'
  if (tz.startsWith('America/')) return 'USD'
  if (tz.startsWith('Asia/')) return 'USD'
  return null
}

function mapLocaleToCurrency(locale: string | undefined): CurrencyCode | null {
  if (!locale) return null
  const l = locale.toLowerCase()
  if (/(^|-)us$/.test(l)) return 'USD'
  if (/(^|-)gb$/.test(l)) return 'GBP'
  if (/(^|-)ca$/.test(l)) return 'CAD'
  if (/(^|-)au$/.test(l)) return 'AUD'
  if (/(^|-)in$/.test(l)) return 'INR'
  if (/(^|-)jp$/.test(l)) return 'JPY'
  if (/(^|-)cn$/.test(l)) return 'CNY'
  if (/(^|-)ch$/.test(l)) return 'CHF'
  if (/(^|-)br$/.test(l)) return 'BRL'
  if (/(^|-)pk$/.test(l)) return 'PKR'
  // Many European locales → EUR
  if (/(^|-)de$/.test(l) || /(^|-)fr$/.test(l) || /(^|-)es$/.test(l) || /(^|-)it$/.test(l) || /(^|-)nl$/.test(l) || /(^|-)pt$/.test(l)) return 'EUR'
  return null
}

export function detectUserCurrency(timezone?: string, locale?: string): CurrencyCode {
  // Prefer timezone mapping, then locale, then fallback to USD
  const tzCurrency = timezone ? mapTimezoneToCurrency(timezone) : null
  if (tzCurrency && CURRENCIES[tzCurrency]) return tzCurrency
  const locCurrency = locale ? mapLocaleToCurrency(locale) : null
  if (locCurrency && CURRENCIES[locCurrency]) return locCurrency
  return 'USD'
}

// Suggest currency from timezone for manual settings flows
export function suggestCurrencyForTimezone(timezone: string): CurrencyCode {
  const mapped = mapTimezoneToCurrency(timezone)
  return (mapped && CURRENCIES[mapped]) ? mapped : 'USD'
}

// Return a comprehensive list of IANA timezones if supported, otherwise fallback list
export function getAllTimezones(): string[] {
  try {
    // @ts-ignore
    if (typeof Intl?.supportedValuesOf === 'function') {
      // @ts-ignore
      const tzs: string[] = Intl.supportedValuesOf('timeZone')
      // Ensure Pakistan is present
      if (!tzs.includes('Asia/Karachi')) tzs.push('Asia/Karachi')
      return tzs
    }
  } catch {}

  // Fallback curated list including Pakistan and major regions
  return [
    'UTC',
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Zurich',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Kolkata',
    'Asia/Karachi',
    'Australia/Sydney',
  ]
}
