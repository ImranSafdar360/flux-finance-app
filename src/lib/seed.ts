import connectDB from './mongodb';
import Category from '@/models/Category';

const defaultCategories = [
  {
    name: 'Food & Dining',
    description: 'Restaurants, groceries, and food-related expenses',
    color: '#FF6B6B',
    icon: '🍽️',
    isDefault: true,
  },
  {
    name: 'Transportation',
    description: 'Gas, public transport, rideshare, and vehicle expenses',
    color: '#4ECDC4',
    icon: '🚗',
    isDefault: true,
  },
  {
    name: 'Entertainment',
    description: 'Movies, games, subscriptions, and leisure activities',
    color: '#45B7D1',
    icon: '🎬',
    isDefault: true,
  },
  {
    name: 'Shopping',
    description: 'Clothing, electronics, and general shopping',
    color: '#96CEB4',
    icon: '🛍️',
    isDefault: true,
  },
  {
    name: 'Utilities',
    description: 'Electricity, water, internet, and phone bills',
    color: '#FFEAA7',
    icon: '⚡',
    isDefault: true,
  },
  {
    name: 'Healthcare',
    description: 'Medical expenses, pharmacy, and health services',
    color: '#DDA0DD',
    icon: '🏥',
    isDefault: true,
  },
  {
    name: 'Education',
    description: 'Books, courses, and educational expenses',
    color: '#98D8C8',
    icon: '📚',
    isDefault: true,
  },
  {
    name: 'Travel',
    description: 'Hotels, flights, and travel-related expenses',
    color: '#F7DC6F',
    icon: '✈️',
    isDefault: true,
  },
  {
    name: 'Insurance',
    description: 'Health, auto, home, and other insurance payments',
    color: '#BB8FCE',
    icon: '🛡️',
    isDefault: true,
  },
  {
    name: 'Other',
    description: 'Miscellaneous expenses that don\'t fit other categories',
    color: '#85C1E9',
    icon: '📦',
    isDefault: true,
  },
];

export async function seedDefaultCategories() {
  try {
    await connectDB();
    
    // Check if categories already exist
    const existingCategories = await Category.find({ isDefault: true });
    
    if (existingCategories.length === 0) {
      await Category.insertMany(defaultCategories);
      console.log('✅ Default categories seeded successfully');
    } else {
      console.log('ℹ️ Default categories already exist');
    }
  } catch (error) {
    console.error('❌ Error seeding default categories:', error);
  }
}
