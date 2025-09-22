# 🚀 Quick Start Guide - Expense Tracker

## ⚡ 5-Minute Setup

### 1. Run Setup Script
```bash
./scripts/setup.sh
```

### 2. Get Your API Keys (All FREE!)

#### 🔑 Google OAuth (2 minutes)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project → Enable Google+ API
3. Create OAuth 2.0 credentials
4. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Copy Client ID & Secret to `.env.local`

#### 🤖 Google Gemini AI (1 minute)
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy to `.env.local` as `GEMINI_API_KEY`

#### 📧 Gmail Setup (2 minutes)
1. Enable 2FA on Gmail
2. Generate App Password: [Google Account Settings](https://myaccount.google.com/)
3. Use App Password in `.env.local`

#### 💱 Exchange Rate API (1 minute)
1. Sign up at [ExchangeRate-API](https://exchangerate-api.com/) (FREE)
2. Get API key
3. Add to `.env.local`

### 3. Start the Application
```bash
npm install
npm run seed
npm run dev
```

Visit: [http://localhost:3000](http://localhost:3000)

## 🎯 What You Get

- ✅ **User Authentication** (Google OAuth + Email)
- ✅ **Expense & Income Tracking**
- ✅ **AI-Powered Insights** (Free Gemini AI)
- ✅ **Budget Management**
- ✅ **Multi-Currency Support**
- ✅ **Admin Panel**
- ✅ **Real-time Analytics**
- ✅ **Mobile Responsive**

## 💰 Total Cost: $0/month

All services are FREE with generous limits!

## 📱 Features Preview

### User Dashboard
- Real-time balance calculation
- Expense categorization
- Income tracking
- Budget progress
- AI insights and recommendations

### Admin Panel
- User management
- Analytics dashboard
- Category management
- Activity logs
- System monitoring

### AI Insights
- Spending pattern analysis
- Budget warnings
- Savings recommendations
- Financial health indicators
- Personalized advice

## 🔧 Environment Variables

Your `.env.local` should look like this:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/expense-tracker

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-generated-secret

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=noreply@expensetracker.com

# APIs
EXCHANGE_RATE_API_KEY=your-exchange-rate-api-key
GEMINI_API_KEY=your-gemini-api-key
```

## 🚀 Deployment

### Deploy to Vercel (FREE)
1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy!

## 📖 Detailed Setup

For complete setup instructions, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)

## 🆘 Need Help?

1. Check the troubleshooting section in SETUP_GUIDE.md
2. Verify all environment variables are set
3. Ensure all services are properly configured
4. Check console for error messages

**Happy coding! 🎉**
