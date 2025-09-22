import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionProvider from "@/components/providers/SessionProvider";
import ToasterProvider from "@/components/providers/ToasterProvider";
import Navbar from "@/components/layout/Navbar";
import SettingsBanner from "@/components/layout/SettingsBanner";
import { RegionalProvider } from "@/components/providers/RegionalProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FluxFinance - Manage Your Finances",
  description: "FluxFinance is a modern expense and budgeting platform with global currency support and advanced analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SessionProvider>
          <RegionalProvider>
            <ToasterProvider />
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
              <SettingsBanner />
              <Navbar />
              <main className="w-full flex justify-center">
                {children}
              </main>
            </div>
          </RegionalProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
