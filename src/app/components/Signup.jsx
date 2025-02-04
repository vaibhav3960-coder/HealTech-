'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const Signup = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('/api/signup', {
        ...formData,
        // Remove confirmPassword as it's not in our schema
        confirmPassword: undefined
      });
      
      setSuccess(true);
      toast.success('Registration successful!');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Something went wrong';
      setError(errorMessage);
      toast.error(errorMessage);
      
      // Add visual feedback for email field if user exists
      if (err.response?.status === 409) {
        const emailInput = document.getElementById('email');
        emailInput.classList.add('border-red-500');
        emailInput.focus();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formFields = [
    { id: 'fullName', label: "Patient's Full Name", type: 'text' },
    { id: 'email', label: 'Email Address', type: 'email' },
    { id: 'phone', label: 'Contact Number', type: 'tel' },
    { id: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
    { id: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
    { id: 'password', label: 'Create Password', type: 'password' },
    { id: 'confirmPassword', label: 'Confirm Password', type: 'password' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl text-center"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <motion.svg 
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="w-8 h-8 text-green-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </motion.svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Registration Complete!</h2>
            <p className="text-gray-600 mb-6">Your account has been created successfully.</p>
            <Link href="/signin">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors"
              >
                Continue to Sign In
              </motion.button>
            </Link>
          </motion.div>
        ) : (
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
              Patient Registration
            </h2>
            <p className="text-center text-gray-600 mb-6">Create your patient account to get started</p>
            
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-4 p-3 rounded-lg bg-red-50 text-red-500 text-sm"
              >
                {error}
              </motion.div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-8">
              {formFields.map((field) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="relative group"
                >
                  {field.type === 'select' ? (
                    <>
                      <select
                        id={field.id}
                        className="peer w-full p-4 border-b-2 border-gray-300 text-gray-900 focus:outline-none focus:border-blue-600 transition-colors bg-transparent"
                        value={formData[field.id]}
                        onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                        required
                      >
                        <option value="">Select {field.label}</option>
                        {field.options.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      <label
                        htmlFor={field.id}
                        className="absolute left-2 -top-5 text-sm text-gray-600"
                      >
                        {field.label}
                      </label>
                    </>
                  ) : (
                    <>
                      <input
                        type={field.type}
                        id={field.id}
                        className={`peer w-full p-4 border-b-2 ${
                          error && field.id === 'email' ? 'border-red-500' : 'border-gray-300'
                        } text-gray-900 placeholder-transparent focus:outline-none focus:border-blue-600 transition-colors`}
                        placeholder={field.label}
                        value={formData[field.id]}
                        onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                        required
                      />
                      <label
                        htmlFor={field.id}
                        className="absolute left-2 -top-5 text-sm text-gray-600 peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:left-4 transition-all peer-focus:-top-5 peer-focus:left-2 peer-focus:text-sm"
                      >
                        {field.label}
                      </label>
                    </>
                  )}
                  <div className="absolute right-3 top-4 text-gray-400 group-focus-within:text-blue-600 transition-colors">
                    {/* Add relevant icons for each field */}
                  </div>
                </motion.div>
              ))}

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
                    <span>Register as Patient</span>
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
              Already have an account?{' '}
              <Link href="/signin" className="text-blue-600 hover:text-blue-700 font-medium">
                Sign In
              </Link>
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Signup;
