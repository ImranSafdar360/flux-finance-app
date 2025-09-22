import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import ActivityLog from '@/models/ActivityLog';

// GET /api/user/settings - Get user settings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.user.id).select('-password');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      name: user.name,
      email: user.email,
      currency: user.currency,
      timezone: user.timezone,
      preferences: user.preferences,
    });
  } catch (error) {
    console.error('Error fetching user settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user settings' },
      { status: 500 }
    );
  }
}

// PUT /api/user/settings - Update user settings
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const { name, currency, timezone, preferences } = body;

    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const oldUser = user.toObject(); // Capture old state for logging

    // Update user fields
    if (name) user.name = name;
    if (currency) user.currency = currency;
    if (timezone) user.timezone = timezone;
    if (preferences) {
      user.preferences = {
        ...user.preferences,
        ...preferences,
      };
    }

    await user.save();

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'update',
      entityType: 'user',
      entityId: user._id.toString(),
      details: {
        description: 'Updated user settings',
        oldValue: oldUser,
        newValue: user.toObject(),
      },
    });

    return NextResponse.json({
      message: 'Settings updated successfully',
      user: {
        name: user.name,
        email: user.email,
        currency: user.currency,
        timezone: user.timezone,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error('Error updating user settings:', error);
    return NextResponse.json(
      { error: 'Failed to update user settings' },
      { status: 500 }
    );
  }
}
