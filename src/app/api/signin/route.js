import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import bcrypt from "bcryptjs";

export async function POST(req) {
    try {
        await dbConnect();
        const { email, password } = await req.json();

        // Find user by email
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return NextResponse.json(
                { error: 'User does not exist' },
                { status: 404 }
            );
        }

        // Compare password
        const isPasswordValid = await user.comparePassword(password);
        
        if (!isPasswordValid) {
            return NextResponse.json(
                { error: 'Invalid password' },
                { status: 401 }
            );
        }

        // Create user object without password
        const userWithoutPassword = {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role
        };

        return NextResponse.json({
            message: 'Login successful',
            user: userWithoutPassword
        });
    } catch (error) {
        return NextResponse.json(
            { error: 'Something went wrong during sign in' },
            { status: 500 }
        );
    }
}
