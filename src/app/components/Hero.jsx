'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FiCheck, FiClock, FiCalendar, FiClipboard, FiShield, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';

const Hero = () => {
  return (
    <div className="relative pt-10">
      {/* Main Hero Section */}
      <div id="home" className="min-h-screen relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-blue-50">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            className="absolute -top-40 -right-32 w-96 h-96 rounded-full bg-blue-100 blur-3xl opacity-30"
          />
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-blue-50 blur-3xl opacity-30"
          />
        </div>

        {/* Main content container */}
        <div className="container mx-auto px-6 py-12 relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            {/* Left side content */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="md:w-1/2 z-10"
            >
              {/* ... existing heading content ... */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium inline-block mb-4">
                  #1 Healthcare Platform
                </span>
                <h1 className="text-5xl md:text-6xl font-bold text-gray-800 leading-tight mb-6">
                  Modern Healthcare{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
                    Management
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Experience seamless healthcare management with our innovative platform. 
                  Book appointments, access medical records, and connect with healthcare 
                  providers - all in one place.
                </p>
              </motion.div>

              {/* Feature list */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-4 mb-8"
              >
                {[
                  { icon: FiClock, text: "24/7 Online Booking" },
                  { icon: FiCalendar, text: "Instant Appointment Scheduling" },
                  { icon: FiClipboard, text: "Digital Medical Records" },
                  { icon: FiShield, text: "Secure & Confidential" },
                ].map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <feature.icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="text-gray-600">{feature.text}</span>
                  </div>
                ))}
              </motion.div>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 mb-8"
              >
                <Link href="/signin">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-blue-800 text-white px-8 py-4 rounded-xl font-medium text-lg shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transition-all"
                  >
                    Get Started
                  </motion.button>
                </Link>
                <Link href="/about">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto bg-white text-gray-800 px-8 py-4 rounded-xl font-medium text-lg border-2 border-gray-200 hover:border-blue-600 transition-colors"
                  >
                    Learn More →
                  </motion.button>
                </Link>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex items-center gap-8"
              >
                <div className="flex -space-x-4">
                  {[...Array(4)].map((_, i) => (
                    <div 
                      key={i}
                      className="w-12 h-12 rounded-full border-2 border-white bg-gradient-to-r from-blue-600 to-blue-800"
                    />
                  ))}
                </div>
                <div>
                  <div className="font-bold text-2xl text-blue-600">50k+</div>
                  <div className="text-gray-600">Happy Patients</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right side image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="md:w-5/12 relative"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: "easeInOut"
                }}
                className="relative z-10"
              >
                <Image
                  src="/hospital-computer.svg"
                  alt="Healthcare Management"
                  width={500}
                  height={400}
                  priority
                  className="w-full h-auto drop-shadow-2xl"
                />
              </motion.div>
              
              {/* Floating elements */}
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="absolute top-0 right-0 w-20 h-20 bg-blue-100 rounded-full blur-xl opacity-60"
              />
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="absolute bottom-1/4 -left-10 w-16 h-16 bg-blue-200 rounded-full blur-xl opacity-60"
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">About Us</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We are committed to providing the best healthcare management solution for patients and healthcare providers.
            </p>
          </div>
          {/* Add your about content here */}
        </div>
      </section>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: '24/7', label: 'Support Available' },
              { number: '100+', label: 'Expert Doctors' },
              { number: '50k+', label: 'Registered Patients' },
              { number: '99%', label: 'Patient Satisfaction' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 rounded-2xl bg-gray-50"
              >
                <div className="text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Our Services</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Comprehensive healthcare services designed to meet all your medical needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Online Consultations',
                description: 'Connect with healthcare providers from the comfort of your home',
                icon: FiPhone,
              },
              {
                title: 'Electronic Health Records',
                description: 'Secure access to your complete medical history',
                icon: FiClipboard,
              },
              {
                title: 'Appointment Scheduling',
                description: 'Easy and quick appointment booking with preferred doctors',
                icon: FiCalendar,
              },
            ].map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                  <service.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">What Our Patients Say</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Real experiences from people who have used our healthcare platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Johnson",
                role: "Patient",
                content: "The online consultation feature saved me so much time. Excellent service!",
                image: "/testimonial1.jpg"
              },
              {
                name: "Michael Chen",
                role: "Patient",
                content: "Very user-friendly platform. Booking appointments has never been easier.",
                image: "/testimonial2.jpg"
              },
              {
                name: "Emma Williams",
                role: "Patient",
                content: "I love having all my medical records in one secure place. Highly recommended!",
                image: "/testimonial3.jpg"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-lg"
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-600 to-blue-800" />
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-800">{testimonial.name}</h4>
                    <p className="text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">&quot;{testimonial.content}&quot;</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Get in Touch</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Have questions? Our team is here to help you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiPhone className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Phone</h3>
                  <p className="text-gray-600">+1 (555) 123-4567</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMail className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Email</h3>
                  <p className="text-gray-600">support@hms.com</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Address</h3>
                  <p className="text-gray-600">123 Healthcare Street, Medical City, MC 12345</p>
                </div>
              </div>
            </div>

            <form className="space-y-6">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
              <input
                type="email"
                placeholder="Your Email"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
              <textarea
                rows="4"
                placeholder="Your Message"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              ></textarea>
              <button className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white px-8 py-4 rounded-xl font-medium text-lg shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transition-all">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;