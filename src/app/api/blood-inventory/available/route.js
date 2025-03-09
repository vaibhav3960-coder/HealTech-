import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import BloodInventory from '@/app/models/BloodInventorySchema';

export async function GET() {
  try {
    await dbConnect();

    // Get available blood units
    const inventory = await BloodInventory.find({
      status: 'available',
      quantity: { $gt: 0 },
      expiryDate: { $gt: new Date() }
    })
    .sort({ bloodType: 1 })
    .select('bloodType quantity status');

    // Group by blood type and sum quantities
    const groupedInventory = inventory.reduce((acc, item) => {
      const existing = acc.find(x => x.bloodType === item.bloodType);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        acc.push({
          bloodType: item.bloodType,
          quantity: item.quantity
        });
      }
      return acc;
    }, []);

    return NextResponse.json(groupedInventory);
  } catch (error) {
    console.error('Error fetching available blood:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
