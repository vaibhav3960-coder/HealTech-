'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import axios from "axios";
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const Signin = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  console.log("password being set:" ,formData.password);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/signin', formData);
      toast.success('Signed in successfully!');
      // Redirect to dashboard or home page
      router.push('/dashboard');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Something went wrong';
      setError(errorMessage);
      toast.error(errorMessage);
      
      // Highlight the relevant field based on error
      if (err.response?.status === 404) {
        document.getElementById('email').classList.add('border-red-500');
      } else if (err.response?.status === 401) {
        document.getElementById('password').classList.add('border-red-500');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Remove error highlighting on input change
  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    document.getElementById(id).classList.remove('border-red-500');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl w-full max-w-md relative overflow-hidden"
      >
        {isLoading && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1 }}
            className="absolute top-0 left-0 h-1 bg-blue-600"
          />
        )}

        <h2 className="text-3xl font-bold text-gray-800 mb-2 text-center">
          Welcome Back
        </h2>
        <p className="text-center text-gray-600 mb-6">Sign in to your account</p>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-lg bg-red-50 text-red-500 text-sm"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
          >
            <input
              type="email"
              id="email"
              className="peer w-full p-4 border-b-2 border-gray-300 text-gray-900 placeholder-transparent focus:outline-none focus:border-blue-600 transition-colors"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
            <label
              htmlFor="email"
              className="absolute left-2 -top-5 text-sm text-gray-600 peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 transition-all peer-focus:-top-5 peer-focus:left-2 peer-focus:text-sm"
            >
              Email
            </label>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative"
          >
            <input
              type="password"
              id="password"
              className="peer w-full p-4 border-b-2 border-gray-300 text-gray-900 placeholder-transparent focus:outline-none focus:border-blue-600 transition-colors"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
            <label
              htmlFor="password"
              className="absolute left-2 -top-5 text-sm text-gray-600 peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 transition-all peer-focus:-top-5 peer-focus:left-2 peer-focus:text-sm"
            >
              Password
            </label>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 transition-all disabled:bg-blue-400 flex items-center justify-center space-x-2 group"
          >
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
              />
            ) : (
              <>
                <span>Sign In</span>
                <motion.span
                  className="group-hover:translate-x-1 transition-transform"
                >→</motion.span>
              </>
            )}
          </motion.button>
        </form>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center text-gray-600"
        >
          Don't have an account?{' '}
          <Link href="/signup" className="text-blue-600 hover:text-blue-700 font-medium">
            Sign Up
          </Link>
        </motion.p>
      </motion.div>
    </div>
  );
};

export default Signin;
