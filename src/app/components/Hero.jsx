import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

const Hero = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="md:w-1/2 mb-8 md:mb-0">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
              Healthcare Management
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Streamline your hospital operations with our comprehensive management system. 
              Efficient, secure, and user-friendly.
            </p>
            <div className="flex gap-4">
              <Link href="/signin">
                <button className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                  Sign In
                </button>
              </Link>
              <Link href="/signup">
                <button className="bg-white text-blue-600 px-8 py-3 rounded-lg border-2 border-blue-600 hover:bg-blue-50 transition-colors">
                  Sign Up
                </button>
              </Link>
            </div>
          </div>
          <div className="md:w-1/4">
            <Image
              src="/hospital-computer.svg"
              alt="Hospital Management"
              width={600}
              height={400}
              priority
              className="w-full h-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;