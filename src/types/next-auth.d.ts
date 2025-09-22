import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
      role: 'user' | 'admin';
      currency: string;
      timezone: string;
      preferences: {
        theme: 'light' | 'dark' | 'system';
        notifications: {
          email: boolean;
          push: boolean;
          recurringReminders: boolean;
          budgetAlerts: boolean;
        };
      };
    };
  }

  interface User {
    role: 'user' | 'admin';
    currency: string;
    timezone: string;
    preferences: {
      theme: 'light' | 'dark' | 'system';
      notifications: {
        email: boolean;
        push: boolean;
        recurringReminders: boolean;
        budgetAlerts: boolean;
      };
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'user' | 'admin';
    currency: string;
    timezone: string;
    preferences: {
      theme: 'light' | 'dark' | 'system';
      notifications: {
        email: boolean;
        push: boolean;
        recurringReminders: boolean;
        budgetAlerts: boolean;
      };
    };
  }
}
