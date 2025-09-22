# 🚀 Expense Tracker Setup Guide

This guide will help you configure all the necessary API keys and services to get your Expense Tracker application running.

## 📋 Prerequisites

- Node.js 18+ installed
- MongoDB (local or MongoDB Atlas)
- Gmail account (for email authentication)
- Google account (for OAuth and Gemini AI)

## 🔧 Environment Configuration

### 1. Create Environment File

Copy the example environment file:
```bash
cp .env.example .env.local
```

### 2. Configure Basic Settings

Edit `.env.local` with your settings:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/expense-tracker
# For production, use MongoDB Atlas connection string

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email (for email authentication)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=noreply@expensetracker.com

# Exchange Rate API
EXCHANGE_RATE_API_KEY=your-exchange-rate-api-key

# AI API (for insights) - Using Google Gemini (free)
GEMINI_API_KEY=your-gemini-api-key
```

## 🔑 How to Get API Keys and Credentials

### 1. Google OAuth Setup (FREE)

**Step 1: Go to Google Cloud Console**
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API (or Google Identity API)

**Step 2: Create OAuth Credentials**
1. Go to "Credentials" in the left sidebar
2. Click "Create Credentials" → "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://yourdomain.com/api/auth/callback/google` (production)
5. Copy the Client ID and Client Secret to your `.env.local`

### 2. Google Gemini AI Setup (FREE)

**Step 1: Get Gemini API Key**
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key to your `.env.local` as `GEMINI_API_KEY`

**Benefits of Gemini:**
- ✅ Completely FREE
- ✅ 15 requests per minute
- ✅ 1 million tokens per day
- ✅ No credit card required
- ✅ High-quality AI insights

### 3. Email Configuration (FREE with Gmail)

**Step 1: Enable 2-Factor Authentication**
1. Go to your [Google Account settings](https://myaccount.google.com/)
2. Navigate to "Security"
3. Enable "2-Step Verification"

**Step 2: Generate App Password**
1. In Google Account settings, go to "Security"
2. Under "2-Step Verification", click "App passwords"
3. Select "Mail" and "Other (custom name)"
4. Enter "Expense Tracker" as the name
5. Copy the generated 16-character password
6. Use this password in your `.env.local` as `EMAIL_SERVER_PASSWORD`

**Step 3: Configure Email Settings**
```env
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-gmail@gmail.com
EMAIL_SERVER_PASSWORD=your-16-character-app-password
EMAIL_FROM=noreply@expensetracker.com
```

### 4. Exchange Rate API (FREE Options)

**Option 1: ExchangeRate-API (Recommended - FREE)**
1. Visit [ExchangeRate-API](https://exchangerate-api.com/)
2. Sign up for a free account
3. Get your API key (1,500 requests/month free)
4. Add to `.env.local` as `EXCHANGE_RATE_API_KEY`

**Option 2: Fixer.io (FREE tier)**
1. Visit [Fixer.io](https://fixer.io/)
2. Sign up for free plan (100 requests/month)
3. Get your API key
4. Add to `.env.local` as `EXCHANGE_RATE_API_KEY`

**Option 3: CurrencyAPI (FREE tier)**
1. Visit [CurrencyAPI](https://currencyapi.com/)
2. Sign up for free plan (300 requests/month)
3. Get your API key
4. Add to `.env.local` as `EXCHANGE_RATE_API_KEY`

### 5. MongoDB Setup

**Option 1: Local MongoDB (FREE)**
1. Install MongoDB locally
2. Start MongoDB service
3. Use: `MONGODB_URI=mongodb://localhost:27017/expense-tracker`

**Option 2: MongoDB Atlas (FREE tier)**
1. Visit [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (M0 Sandbox - FREE)
4. Create a database user
5. Get connection string
6. Use: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker`

### 6. NextAuth Secret

Generate a secure secret:
```bash
# Option 1: Using OpenSSL
openssl rand -base64 32

# Option 2: Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Option 3: Online generator
# Visit: https://generate-secret.vercel.app/32
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment
```bash
# Copy and edit environment file
cp .env.example .env.local
# Edit .env.local with your API keys
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Open Application
Visit [http://localhost:3000](http://localhost:3000)

## 📊 Cost Breakdown (All FREE!)

| Service | Cost | Limits |
|---------|------|--------|
| Google OAuth | FREE | Unlimited |
| Google Gemini AI | FREE | 15 req/min, 1M tokens/day |
| Gmail SMTP | FREE | 500 emails/day |
| ExchangeRate-API | FREE | 1,500 requests/month |
| MongoDB Atlas | FREE | 512MB storage |
| Vercel Hosting | FREE | 100GB bandwidth/month |

**Total Cost: $0/month** 🎉

## 🔧 Troubleshooting

### Common Issues:

**1. MongoDB Connection Error**
```bash
# Make sure MongoDB is running
sudo systemctl start mongod

# Or for MongoDB Atlas, check connection string
```

**2. Google OAuth Error**
- Verify redirect URIs match exactly
- Check Client ID and Secret are correct
- Ensure Google+ API is enabled

**3. Email Authentication Not Working**
- Verify 2FA is enabled on Gmail
- Use App Password, not regular password
- Check SMTP settings

**4. Gemini AI Not Working**
- Verify API key is correct
- Check quota limits
- Ensure internet connection

## 🚀 Deployment

### Deploy to Vercel (FREE)

1. Push code to GitHub
2. Connect to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker
NEXTAUTH_URL=https://yourdomain.vercel.app
NEXTAUTH_SECRET=your-production-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourdomain.com
EXCHANGE_RATE_API_KEY=your-exchange-rate-api-key
GEMINI_API_KEY=your-gemini-api-key
```

## 📱 Features Available

Once configured, you'll have access to:

- ✅ User authentication (Google OAuth + Email)
- ✅ Expense and income tracking
- ✅ Budget management
- ✅ AI-powered insights
- ✅ Multi-currency support
- ✅ Admin panel
- ✅ Real-time analytics
- ✅ Export functionality
- ✅ Mobile-responsive design

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Ensure all services are properly configured
4. Check the console for error messages

**Happy coding! 🎉**
