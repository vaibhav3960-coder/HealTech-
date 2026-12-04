import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Content from "@/app/models/ContentSchema";
import { cookies } from 'next/headers';
import * as jose from 'jose';

export async function GET() {
  try {
    // Get token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('token');

    if (!token) {
      return NextResponse.json(
        { error: "No authentication token" },
        { status: 401 }
      );
    }

    try {
      // Verify token
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jose.jwtVerify(token.value, secret);

      // Verify admin role
      if (!['admin', 'superadmin'].includes(payload.role)) {
        return NextResponse.json(
          { error: "Unauthorized access" },
          { status: 401 }
        );
      }
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    await dbConnect();
    let content = await Content.findOne();
    
    if (!content) {
      content = await Content.create({});
    }

    return NextResponse.json(content);
  } catch (error) {
    console.error('Content fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    // Get token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('token');

    if (!token) {
      return NextResponse.json(
        { error: "No authentication token" },
        { status: 401 }
      );
    }

    try {
      // Verify token
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jose.jwtVerify(token.value, secret);

      // Verify admin role
      if (!['admin', 'superadmin'].includes(payload.role)) {
        return NextResponse.json(
          { error: "Unauthorized access" },
          { status: 401 }
        );
      }
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    await dbConnect();
    const updatedContent = await req.json();
    
    console.log('Attempting to save content:', updatedContent);

    // Create a clean update object
    const updateData = {
      achievements: updatedContent.achievements || [],
      location: {
        address: updatedContent.location?.address || '',
        phone: updatedContent.location?.phone || '',
        email: updatedContent.location?.email || ''
      },
      hours: {
        weekdays: updatedContent.hours?.weekdays || '',
        saturday: updatedContent.hours?.saturday || '',
        sunday: updatedContent.hours?.sunday || ''
      }
    };

    // First try to find existing content
    let content = await Content.findOne();
    
    if (content) {
      // Update existing document
      content.achievements = updateData.achievements;
      content.location = updateData.location;
      content.hours = updateData.hours;
      content.updatedAt = new Date();
      
      await content.save();
    } else {
      // Create new document
      content = await Content.create(updateData);
    }

    console.log('Successfully saved content:', content);
    
    return NextResponse.json({
      success: true,
      message: 'Content updated successfully',
      content
    });

  } catch (error) {
    console.error('Content update error:', error);
    return NextResponse.json(
      { error: `Failed to update content: ${error.message}` },
      { status: 500 }
    );
  }
}
