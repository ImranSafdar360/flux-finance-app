import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Category from '@/models/Category';
import ActivityLog from '@/models/ActivityLog';

// GET /api/categories - Get all categories
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive');

    const query: Record<string, unknown> = {
      $or: [
        { isDefault: true },
        { createdBy: session.user.id },
      ],
    };

    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }

    const categories = await Category.find(query).sort({ isDefault: -1, name: 1 });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create a new category
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const { name, description, color, icon } = body;

    // Validate required fields
    if (!name || !color || !icon) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if category with same name already exists for this user
    const existingCategory = await Category.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      $or: [
        { createdBy: session.user.id },
        { isDefault: true },
      ],
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'Category with this name already exists' },
        { status: 400 }
      );
    }

    const category = new Category({
      name,
      description,
      color,
      icon,
      createdBy: session.user.id,
    });

    await category.save();

    // Log activity
    await ActivityLog.create({
      userId: session.user.id,
      action: 'create',
      entityType: 'category',
      entityId: category._id.toString(),
      details: {
        description: `Created category: ${name}`,
        newValue: category,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
