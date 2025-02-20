'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FiClock, FiCalendar, FiClipboard, FiShield, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';

const Hero = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 200]);

  return (
    <div className="relative pt-10">
      {/* Main Hero Section */}
      <div id="home" className="min-h-screen relative overflow-hidden bg-gradient-to-b from-white via-gray-50 to-white">
        {/* Grid Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-[0.2]" />
          
          {/* Subtle gradient orbs */}
          <div className="absolute top-20 right-0 w-96 h-96 rounded-full 
                        bg-gradient-to-br from-blue-100 to-violet-100 blur-3xl opacity-20" />
          <div className="absolute bottom-20 left-0 w-96 h-96 rounded-full 
                        bg-gradient-to-br from-violet-100 to-blue-100 blur-3xl opacity-20" />
        </div>

        {/* Main content container */}
        <div className="container mx-auto px-6 py-12 relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            {/* Left side content with enhanced glassmorphism */}
            <motion.div 
              style={{ y }}
              className="md:w-1/2 z-10 p-8 rounded-2xl bg-white/70 backdrop-blur-xl
                        shadow-[0_0_50px_rgba(0,0,0,0.1)] border border-gray-100"
            >
              {/* Enhanced heading content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <span className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-violet-50 
                              text-blue-600 text-sm font-medium inline-block mb-4 border border-blue-100">
                  Next-Gen Healthcare Platform
                </span>
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
                  Future of{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600">
                    Healthcare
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

              {/* Enhanced CTA Buttons */}
              <motion.div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link href="/signin">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(37, 99, 235, 0.2)" }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-violet-600 
                             text-white px-8 py-4 rounded-xl font-medium text-lg
                             shadow-lg hover:shadow-blue-500/50 transition-all"
                  >
                    Get Started
                  </motion.button>
                </Link>
                <Link href="/about">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto bg-white text-gray-800 px-8 py-4 rounded-xl 
                             font-medium text-lg border-2 border-gray-100 hover:border-blue-200 
                             transition-colors"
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

            {/* Enhanced right side image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="md:w-5/12 relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-violet-100 rounded-3xl blur-3xl"></div>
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

      {/* Enhanced sections with modern glassmorphism */}
      <section id="about" className="py-20 bg-gradient-to-b from-gray-50 to-gray-100 relative">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl font-bold text-blue-600 mb-4"
            >
              About Us
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-gray-600 max-w-2xl mx-auto"
            >
              We are committed to providing the best healthcare management solution for patients and healthcare providers.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Stats Section - Fixed */}
      <section className="py-16 relative bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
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
                className="text-center p-6 rounded-2xl bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 hover:border-blue-200/50 
                          shadow-lg shadow-gray-200/50 hover:shadow-blue-200/10 transition-all"
              >
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-violet-400 
                              bg-clip-text text-transparent mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-blue-600 mb-4">Our Services</h2>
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
                className="bg-white/50 backdrop-blur-xl border border-gray-100 p-8 rounded-2xl
                          hover:bg-gray-50/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                  <service.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-blue-600 mb-4">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section - Fixed */}
      <section id="testimonials" className="py-20 relative bg-gradient-to-b from-gray-100 to-gray-50">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-blue-600 mb-4">What Our Patients Say</h2>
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
                className="bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-xl 
                          border border-gray-100 p-8 rounded-2xl hover:border-blue-200/50
                          shadow-lg shadow-gray-200/50 hover:shadow-blue-200/10 transition-all"
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-600 to-blue-800" />
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">&quot;{testimonial.content}&quot;</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section - Fixed */}
      <section id="contact" className="py-20 relative bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-blue-600 mb-4">Get in Touch</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Have questions? Our team is here to help you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 p-4 rounded-xl
                          hover:border-blue-200/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiPhone className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-600">Phone</h3>
                  <p className="text-gray-600">+1 (555) 123-4567</p>
                </div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 p-4 rounded-xl
                          hover:border-blue-200/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMail className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-600">Email</h3>
                  <p className="text-gray-600">support@hms.com</p>
                </div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 p-4 rounded-xl
                          hover:border-blue-200/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-600">Address</h3>
                  <p className="text-gray-600">123 Healthcare Street, Medical City, MC 12345</p>
                </div>
              </motion.div>
            </div>

            <form className="space-y-6 bg-gradient-to-br from-white/80 to-gray-50/80 
                           backdrop-blur-xl border border-gray-100 p-8 rounded-2xl">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-100 
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900
                          placeholder:text-gray-400"
              />
              <input
                type="email"
                placeholder="Your Email"
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-100 
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900
                          placeholder:text-gray-400"
              />
              <textarea
                rows="4"
                placeholder="Your Message"
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-100 
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900
                          placeholder:text-gray-400"
              ></textarea>
              <button className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white 
                               px-8 py-4 rounded-xl font-medium text-lg shadow-lg 
                               hover:shadow-blue-500/50 transition-all">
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