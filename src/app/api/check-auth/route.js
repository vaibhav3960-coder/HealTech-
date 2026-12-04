import { verifyToken } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const token = request.cookies.get('token')?.value;
        
        if (!token) {
            return NextResponse.json({ authenticated: false }, { status: 200 });
        }

        const user = await verifyToken(token);
        return NextResponse.json({ 
            authenticated: true, 
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                role: user.role
            }
        }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ authenticated: false }, { status: 200 });
    }
}
