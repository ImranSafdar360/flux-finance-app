import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Expense from '@/models/Expense';
import Income from '@/models/Income';
import Category from '@/models/Category';
import ActivityLog from '@/models/ActivityLog';

// GET /api/admin/analytics - Get admin analytics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // User statistics
    const [
      totalUsers,
      activeUsers,
      newUsers,
      userGrowth,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startDate } }),
      User.countDocuments({ 
        createdAt: { 
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) 
        } 
      }),
      User.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

    // Financial statistics
    const [
      totalExpenses,
      totalIncome,
      expenseGrowth,
      incomeGrowth,
      categoryStats,
    ] = await Promise.all([
      Expense.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Income.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Income.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        {
          $lookup: {
            from: 'categories',
            localField: 'category',
            foreignField: '_id',
            as: 'categoryInfo',
          },
        },
        { $unwind: '$categoryInfo' },
        {
          $group: {
            _id: '$categoryInfo.name',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            color: { $first: '$categoryInfo.color' },
          },
        },
        { $sort: { totalAmount: -1 } },
        { $limit: 10 },
      ]),
    ]);

    // Activity statistics
    const [
      expenseCount,
      incomeCount,
      recentActivity,
      activityByType,
    ] = await Promise.all([
      Expense.countDocuments(),
      Income.countDocuments(),
      ActivityLog.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(10),
      ActivityLog.aggregate([
        {
          $group: {
            _id: '$action',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const totalTransactions = expenseCount + incomeCount;

    // Monthly trends
    const monthlyTrends = await Expense.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          expenses: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    const monthlyIncomeTrends = await Income.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          income: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    return NextResponse.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        new: newUsers,
        growth: userGrowth,
      },
      financial: {
        totalExpenses: totalExpenses[0]?.total || 0,
        totalIncome: totalIncome[0]?.total || 0,
        periodExpenses: expenseGrowth[0]?.total || 0,
        periodIncome: incomeGrowth[0]?.total || 0,
        categoryStats,
        monthlyTrends,
        monthlyIncomeTrends,
      },
      activity: {
        totalTransactions,
        recentActivity,
        activityByType,
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
