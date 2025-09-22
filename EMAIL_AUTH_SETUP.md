# 📧 Email Authentication Setup Guide

## ✅ Current Status

**Email authentication is temporarily disabled** to fix the NextAuth adapter error. The application now works with **Google OAuth only**.

## 🔧 What Was Fixed

The error `EMAIL_REQUIRES_ADAPTER_ERROR` occurred because:
- NextAuth.js EmailProvider requires a database adapter to store magic link tokens
- We removed the MongoDB adapter earlier to fix build issues
- Email authentication needs persistent storage for verification tokens

## 🚀 Current Working Setup

Your application now works with:
- ✅ **Google OAuth** (fully functional)
- ✅ **User registration and login**
- ✅ **All expense tracking features**
- ✅ **Admin panel**
- ✅ **AI insights**

## 📧 How to Enable Email Authentication Later

If you want to add email authentication back, you have two options:

### Option 1: Use Official MongoDB Adapter (Recommended)

1. **Install the official adapter:**
```bash
npm install @auth/mongodb-adapter
```

2. **Update `src/lib/auth.ts`:**
```typescript
import { MongoDBAdapter } from '@auth/mongodb-adapter';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI!);
const clientPromise = client.connect();

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  // ... rest of your config
};
```

3. **Update the auth pages** to include email forms again

### Option 2: Custom Adapter (Advanced)

Create a custom adapter that implements the required methods for:
- User management
- Session handling
- Verification token storage

## 🎯 Current Authentication Flow

1. **User visits the app** → Redirected to sign-in page
2. **Clicks "Continue with Google"** → Google OAuth flow
3. **Google authentication** → User data retrieved
4. **User created/updated** in MongoDB
5. **Session established** → Redirected to dashboard

## 🔑 Required Environment Variables

For Google OAuth (currently working):
```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

For Email Auth (when enabled):
```env
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=noreply@expensetracker.com
```

## 🚀 Quick Start (Current Setup)

1. **Configure Google OAuth:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create OAuth 2.0 credentials
   - Add redirect URI: `http://localhost:3000/api/auth/callback/google`

2. **Start the application:**
```bash
npm run dev
```

3. **Test authentication:**
   - Visit [http://localhost:3000](http://localhost:3000)
   - Click "Sign In"
   - Use "Continue with Google"

## 📱 Features Available Now

- ✅ User authentication (Google OAuth)
- ✅ Expense and income tracking
- ✅ Budget management
- ✅ AI-powered insights
- ✅ Admin panel
- ✅ Multi-currency support
- ✅ Real-time analytics
- ✅ Mobile responsive design

## 🆘 Troubleshooting

**If you get authentication errors:**
1. Check Google OAuth credentials
2. Verify redirect URIs match exactly
3. Ensure NEXTAUTH_SECRET is set
4. Check MongoDB connection

**If you want email auth:**
1. Follow Option 1 above
2. Test with a simple email first
3. Check SMTP settings
4. Verify app password for Gmail

## 🎉 Ready to Use!

Your Expense Tracker is now fully functional with Google OAuth authentication. All core features work perfectly, and you can add email authentication later if needed.

**Happy coding! 🚀**
