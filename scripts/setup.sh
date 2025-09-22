#!/bin/bash

echo "🚀 Expense Tracker Setup Script"
echo "================================"

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    cp .env.example .env.local
    echo "✅ Created .env.local from .env.example"
else
    echo "⚠️  .env.local already exists, skipping creation"
fi

# Generate NextAuth secret
echo ""
echo "🔐 Generating NextAuth secret..."
SECRET=$(node scripts/generate-secret.js | grep -A1 "Generated NextAuth Secret:" | tail -1)
echo "Generated secret: $SECRET"

# Update .env.local with the secret
if [ -f .env.local ]; then
    # Replace the placeholder secret
    sed -i "s/NEXTAUTH_SECRET=your-secret-key-here/NEXTAUTH_SECRET=$SECRET/" .env.local
    echo "✅ Updated .env.local with generated secret"
fi

echo ""
echo "📋 Next Steps:"
echo "1. Edit .env.local with your API keys:"
echo "   - Google OAuth credentials"
echo "   - Gemini API key"
echo "   - Email configuration"
echo "   - Exchange rate API key"
echo "   - MongoDB connection string"
echo ""
echo "2. Install dependencies:"
echo "   npm install"
echo ""
echo "3. Seed the database:"
echo "   npm run seed"
echo ""
echo "4. Start development server:"
echo "   npm run dev"
echo ""
echo "📖 For detailed setup instructions, see SETUP_GUIDE.md"
echo ""
echo "🎉 Setup complete! Happy coding!"
