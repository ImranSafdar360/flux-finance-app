# Expense Tracker Web Application

A modern, full-stack expense tracking application built with Next.js, MongoDB, and NextAuth.js. Features include user authentication, expense/income management, budget tracking, admin panel, and advanced analytics.

## 🚀 Features

### Core Features
- **User Authentication**: Google OAuth and email-based authentication
- **Expense Management**: Add, edit, delete, and categorize expenses
- **Income Tracking**: Track income sources and amounts
- **Budget Management**: Set and monitor budget goals
- **Real-time Balance**: Automatic calculation of income vs expenses
- **Recurring Transactions**: Set up recurring expenses and income
- **Search & Filter**: Advanced filtering by date, category, amount
- **Export Reports**: PDF and CSV export functionality

### Admin Panel
- **User Management**: Full CRUD operations for users
- **Category Management**: Manage expense categories
- **Analytics Dashboard**: User activity, spending trends, category analysis
- **Role-based Access**: Admin and user roles with different permissions
- **Activity Logs**: Monitor all user actions and changes

### Advanced Features
- **Multi-currency Support**: Support for multiple currencies
- **Dark Theme**: Modern dark theme with accent colors
- **Responsive Design**: Mobile-first, fully responsive UI
- **Real-time Updates**: Live data updates and notifications
- **Data Visualization**: Charts and graphs for financial insights
- **Offline Support**: PWA features for offline usage

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS
- **UI Components**: ShadCN UI, Radix UI
- **Authentication**: NextAuth.js
- **Database**: MongoDB with Mongoose
- **State Management**: Zustand
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB (local or MongoDB Atlas)
- Google OAuth credentials (optional)
- Email service credentials (optional)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd expense-tracker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/expense-tracker
# For production, use MongoDB Atlas connection string

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email (optional)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=noreply@expensetracker.com

# Exchange Rate API (optional)
EXCHANGE_RATE_API_KEY=your-exchange-rate-api-key

# AI API (optional)
OPENAI_API_KEY=your-openai-api-key
```

### 4. Database Setup

Make sure MongoDB is running locally or use MongoDB Atlas.

### 5. Seed Default Data

```bash
# Seed default categories
curl -X POST http://localhost:3000/api/seed
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # User dashboard
│   ├── admin/             # Admin panel
│   └── expenses/          # Expense management
├── components/            # React components
│   ├── ui/               # ShadCN UI components
│   ├── layout/           # Layout components
│   └── providers/        # Context providers
├── lib/                  # Utility functions
├── models/               # MongoDB models
└── types/                # TypeScript types
```

## 🔐 Authentication Setup

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://yourdomain.com/api/auth/callback/google` (production)

### Email Authentication Setup

1. Create an app password for your Gmail account
2. Use the app password in `EMAIL_SERVER_PASSWORD`
3. Configure SMTP settings in the environment variables

## 🎨 Customization

### Themes
The application uses TailwindCSS with a custom dark theme. You can modify colors in `tailwind.config.js`.

### Categories
Default categories are seeded automatically. You can add custom categories through the admin panel or by modifying the seed data.

## 🚀 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### MongoDB Atlas Setup

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string
4. Update `MONGODB_URI` in environment variables

## 📊 API Endpoints

### User Endpoints
- `GET /api/expenses` - Get user expenses
- `POST /api/expenses` - Create expense
- `GET /api/income` - Get user income
- `POST /api/income` - Create income entry
- `GET /api/categories` - Get categories

### Admin Endpoints
- `GET /api/admin/users` - Get all users
- `GET /api/admin/analytics` - Get analytics data
- `PUT /api/admin/users` - Update user role

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@expensetracker.com or create an issue in the repository.

## 🔄 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced AI insights
- [ ] Multi-language support
- [ ] Team/family expense sharing
- [ ] Investment tracking
- [ ] Bill reminders
- [ ] Receipt scanning with OCR
- [ ] Bank account integration
- [ ] Tax reporting features

---

Built with ❤️ using Next.js and modern web technologies.