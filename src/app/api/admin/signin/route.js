import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import * as jose from 'jose';

export async function POST(req) {
    try {
        await dbConnect();
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: 'Please enter both email and password' },
                { status: 400 }
            );
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail }).select('+password');
        
        if (!user || !['admin', 'superadmin'].includes(user.role)) {
            return NextResponse.json(
                { error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        const isValid = await user.comparePassword(password);
        if (!isValid) {
            return NextResponse.json(
                { error: 'Invalid password' },
                { status: 401 }
            );
        }

        // Create JWT with proper claims
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const token = await new jose.SignJWT({ 
            _id: user._id.toString(),
            userId: user._id.toString(),
            role: user.role,
            email: user.email,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
        })
            .setProtectedHeader({ alg: 'HS256' })
            .sign(secret);

        const response = NextResponse.json({
            success: true,
            message: 'Login successful',
            user: {
                _id: user._id,
                email: user.email,
                role: user.role
            }
        });

        const isSecure =
            req.nextUrl?.protocol === 'https:' ||
            req.headers.get('x-forwarded-proto') === 'https';

        // Set cookie with proper attributes
        response.cookies.set({
            name: 'token',
            value: token,
            httpOnly: true,
            path: '/',
            secure: isSecure,
            sameSite: 'lax',
            maxAge: 24 * 60 * 60, // 24 hours in seconds
        });

        return response;

    } catch (error) {
        console.error('Signin error:', error);
        return NextResponse.json(
            { error: 'Authentication failed' },
            { status: 500 }
        );
    }
}
