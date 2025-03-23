import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Content from "@/app/models/ContentSchema";

export async function GET() {
  try {
    await dbConnect();
    
    let content = await Content.findOne();
    
    if (!content) {
      content = await Content.create({
        achievements: [
          { number: "20+", label: "Years of Excellence", isActive: true },
          { number: "50K+", label: "Successful Treatments", isActive: true },
          { number: "100+", label: "Medical Staff", isActive: true },
          { number: "95%", label: "Patient Satisfaction", isActive: true }
        ],
        location: {
          address: '123 Healthcare Street, Medical City, MC 12345',
          phone: '+1 (555) 123-4567',
          email: 'support@hms.com'
        },
        hours: {
          weekdays: '8:00 AM - 8:00 PM',
          saturday: '9:00 AM - 6:00 PM',
          sunday: '10:00 AM - 4:00 PM'
        }
      });
    }

    return NextResponse.json(content);
  } catch (error) {
    console.error('Content fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}
