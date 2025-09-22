'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, TrendingUp, DollarSign, BarChart3, Globe2, ShieldCheck, Rocket } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col justify-center items-center min-h-screen bg-gradient-to-b from-indigo-950 via-slate-950 to-slate-900">
      {/* Header */}
      <header className="w-full px-4 lg:px-6 h-16 flex items-center">
        <Link className="flex items-center justify-center" href="/">
          <img src="/fluxfinance-logo.svg" alt="FluxFinance" className="h-7 w-7 mr-2" />
          <span className="text-xl font-bold text-white">FluxFinance</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:text-cyan-300 text-white transition-colors" href="/auth/signin">Sign In</Link>
          <Link className="text-sm font-medium hover:text-cyan-300 text-white transition-colors" href="/auth/signup">Sign Up</Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="w-full pt-12 pb-8 md:pt-24 md:pb-12">
          <div className="container px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">
                  Real‑time, multi‑currency finance management
                </h1>
                <p className="text-gray-300 md:text-lg max-w-prose">
                  FluxFinance helps teams track expenses, manage budgets, and export beautiful reports—all in your local currency and timezone.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg" className="bg-indigo-600 hover:bg-indigo-500">
                    <Link href="/auth/signup"><Rocket className="mr-2 h-5 w-5"/>Start free</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="border-white text-black hover:bg-white hover:text-black">
                    <Link href="/auth/signin">Demo account</Link>
                  </Button>
                </div>
                <div className="flex items-center gap-6 text-gray-300">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">60+</div>
                    <div className="text-xs">Currencies</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">100%</div>
                    <div className="text-xs">Export-ready</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">Zero</div>
                    <div className="text-xs">Setup hassle</div>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white/5 ring-1 ring-white/10 p-6 md:p-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-white/10 p-4">
                    <div className="text-sm text-gray-300">Total Income</div>
                    <div className="text-2xl font-bold text-white mt-1">$12,450</div>
                  </div>
                  <div className="rounded-lg bg-white/10 p-4">
                    <div className="text-sm text-gray-300">Total Expenses</div>
                    <div className="text-2xl font-bold text-white mt-1">$3,280</div>
                  </div>
                  <div className="rounded-lg bg-white/10 p-4 col-span-2">
                    <div className="text-sm text-gray-300 flex items-center"><Globe2 className="h-4 w-4 mr-2"/>Auto timezone & currency</div>
                    <div className="text-xs text-gray-400 mt-1">We detect your locale and convert everything for you.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="w-full border-b border-white/10 rounded-xl py-12 md:py-20 bg-gray-50 dark:bg-gray-900">
          <div className="container px-4 md:px-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">Everything you need</h2>
              <p className="text-gray-500 dark:text-gray-400">Powerful features with a delightful experience.</p>
            </div>
            <div className="mx-auto grid max-w-6xl gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CreditCard className="h-10 w-10 text-indigo-600" />
                  <CardTitle>Smart Expenses</CardTitle>
                  <CardDescription>Fast entry, categories, attachments, and recurring rules.</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <TrendingUp className="h-10 w-10 text-indigo-600" />
                  <CardTitle>Budgets that guide</CardTitle>
                  <CardDescription>Category budgets prevent double counting and keep you on track.</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <BarChart3 className="h-10 w-10 text-indigo-600" />
                  <CardTitle>Beautiful Reports</CardTitle>
                  <CardDescription>Export PDF, DOC, and CSV with brand‑ready tables and charts.</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <Globe2 className="h-10 w-10 text-indigo-600" />
                  <CardTitle>Global by default</CardTitle>
                  <CardDescription>Currency and timezone detection with accurate conversions.</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <ShieldCheck className="h-10 w-10 text-indigo-600" />
                  <CardTitle>Secure</CardTitle>
                  <CardDescription>Auth, role management, and activity logging built‑in.</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <DollarSign className="h-10 w-10 text-indigo-600" />
                  <CardTitle>Crystal pricing</CardTitle>
                  <CardDescription>Start free. Upgrade when your team grows.</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-12">
          <div className="container px-4 md:px-6">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-500 p-8 text-white text-center">
              <h3 className="text-2xl font-bold">Get started with FluxFinance</h3>
              <p className="opacity-90 mt-1">Join in minutes. No credit card required.</p>
              <div className="mt-4">
                <Button asChild size="lg" className="bg-white text-indigo-700 hover:bg-slate-100">
                  <Link href="/auth/signup">Create free account</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-white/10">
        <p className="text-xs text-gray-300">
          © 2024 FluxFinance. All rights reserved.
        </p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4 text-gray-300" href="#">Terms</Link>
          <Link className="text-xs hover:underline underline-offset-4 text-gray-300" href="#">Privacy</Link>
        </nav>
      </footer>
    </div>
  );
}
