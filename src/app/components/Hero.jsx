'use client';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { FiCheck, FiClock, FiCalendar, FiClipboard, FiShield, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';

const Hero = () => {
  const containerRef = useRef(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 200]);

  useEffect(() => {
    // Create a more complex particle system with connecting lines
    const particles = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const init = () => {
      canvas.style.position = 'absolute';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '1';
      containerRef.current?.appendChild(canvas);
      
      const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      
      window.addEventListener('resize', resizeCanvas);
      resizeCanvas();
      
      // Create more sophisticated particles
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 0.5,
          speedX: Math.random() * 1.5 - 0.75,
          speedY: Math.random() * 1.5 - 0.75,
          hue: Math.random() * 60 + 200, // Blue to purple range
        });
      }
    };

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle, i) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        
        if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;
        
        // Draw connecting lines
        particles.forEach((p2, j) => {
          if (i === j) return;
          const dx = particle.x - p2.x;
          const dy = particle.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `hsla(${particle.hue}, 100%, 50%, ${1 - distance/100})`;
            ctx.lineWidth = 0.2;
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${particle.hue}, 100%, 50%, 0.8)`;
        ctx.fill();
      });
      requestAnimationFrame(animate);
    };

    init();
    animate();

    return () => {
      canvas.remove();
    };
  }, []);

  return (
    <div className="relative pt-10" ref={containerRef}>
      {/* Main Hero Section */}
      <div id="home" className="min-h-screen relative overflow-hidden bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        {/* Enhanced background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
          
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.6, 0.3],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            className="absolute -top-40 -right-32 w-96 h-96 rounded-full bg-gradient-to-r from-violet-600 to-blue-500 blur-3xl opacity-30"
          />
          
          {/* Add more glowing orbs */}
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.5, 0.2],
              x: [0, 100, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 blur-3xl opacity-20"
          />
        </div>

        {/* Main content container */}
        <div className="container mx-auto px-6 py-12 relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            {/* Left side content with enhanced glassmorphism */}
            <motion.div 
              style={{ y }}
              className="md:w-1/2 z-10 p-8 rounded-2xl border border-white/10
                        bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl
                        shadow-[0_0_15px_rgba(0,0,0,0.1)]"
            >
              {/* Enhanced heading content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <span className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600/20 to-blue-500/20 
                              text-white text-sm font-medium inline-block mb-4 border border-white/10">
                  Next-Gen Healthcare Platform
                </span>
                <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
                  Future of{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-cyan-500">
                    Healthcare
                  </span>
                </h1>
                <p className="text-xl text-gray-300 leading-relaxed">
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
                    <span className="text-gray-300">{feature.text}</span>
                  </div>
                ))}
              </motion.div>

              {/* Enhanced CTA Buttons */}
              <motion.div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link href="/signin">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(124, 58, 237, 0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-blue-600 
                             text-white px-8 py-4 rounded-xl font-medium text-lg
                             shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 
                             border border-white/10 backdrop-blur-xl"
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
                  <div className="text-gray-300">Happy Patients</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Enhanced right side image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="md:w-5/12 relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-blue-500/10 rounded-3xl blur-3xl"></div>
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
      <section id="about" className="py-20 bg-gradient-to-b from-gray-900 to-gray-800 relative">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl font-bold text-violet-100 mb-4"
            >
              About Us
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-gray-300 max-w-2xl mx-auto"
            >
              We are committed to providing the best healthcare management solution for patients and healthcare providers.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Stats Section - Fixed */}
      <section className="py-16 relative bg-gradient-to-b from-gray-900 to-gray-800">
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
                className="text-center p-6 rounded-2xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-xl border border-white/10 hover:border-violet-500/50 
                          shadow-lg shadow-black/50 hover:shadow-violet-500/10 transition-all"
              >
                <div className="text-4xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 
                              bg-clip-text text-transparent mb-2">{stat.number}</div>
                <div className="text-gray-300 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gradient-to-b from-gray-900 to-gray-800">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-violet-100 mb-4">Our Services</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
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
                className="bg-gray-800/50 backdrop-blur-xl border border-white/10 p-8 rounded-2xl
                          hover:bg-gray-700/50 transition-all"
              >
                <div className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center mb-6">
                  <service.icon className="w-6 h-6 text-violet-400" />
                </div>
                <h3 className="text-xl font-bold text-violet-100 mb-4">{service.title}</h3>
                <p className="text-gray-300">{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section - Fixed */}
      <section id="testimonials" className="py-20 relative bg-gradient-to-b from-gray-800 to-gray-900">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 
                          bg-clip-text text-transparent mb-4">What Our Patients Say</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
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
                className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl 
                          border border-white/10 p-8 rounded-2xl hover:border-violet-500/50
                          shadow-lg shadow-black/50 hover:shadow-violet-500/10 transition-all"
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-600 to-blue-800" />
                  <div className="ml-4">
                    <h4 className="font-bold text-white">{testimonial.name}</h4>
                    <p className="text-gray-300">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-300 italic">&quot;{testimonial.content}&quot;</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section - Fixed */}
      <section id="contact" className="py-20 relative bg-gradient-to-b from-gray-900 to-gray-800">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 
                          bg-clip-text text-transparent mb-4">Get in Touch</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Have questions? Our team is here to help you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-xl border border-white/10 p-4 rounded-xl
                          hover:border-violet-500/50 transition-all"
              >
                <div className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center">
                  <FiPhone className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h3 className="font-bold text-violet-200">Phone</h3>
                  <p className="text-gray-300">+1 (555) 123-4567</p>
                </div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-xl border border-white/10 p-4 rounded-xl
                          hover:border-violet-500/50 transition-all"
              >
                <div className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center">
                  <FiMail className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h3 className="font-bold text-violet-200">Email</h3>
                  <p className="text-gray-300">support@hms.com</p>
                </div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                          backdrop-blur-xl border border-white/10 p-4 rounded-xl
                          hover:border-violet-500/50 transition-all"
              >
                <div className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center">
                  <FiMapPin className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h3 className="font-bold text-violet-200">Address</h3>
                  <p className="text-gray-300">123 Healthcare Street, Medical City, MC 12345</p>
                </div>
              </motion.div>
            </div>

            <form className="space-y-6 bg-gradient-to-br from-gray-800/80 to-gray-900/80 
                           backdrop-blur-xl border border-white/10 p-8 rounded-2xl">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full px-4 py-3 rounded-lg bg-gray-900/50 border border-white/10 
                          focus:ring-2 focus:ring-violet-500 focus:border-transparent text-white
                          placeholder:text-gray-400"
              />
              <input
                type="email"
                placeholder="Your Email"
                className="w-full px-4 py-3 rounded-lg bg-gray-900/50 border border-white/10 
                          focus:ring-2 focus:ring-violet-500 focus:border-transparent text-white
                          placeholder:text-gray-400"
              />
              <textarea
                rows="4"
                placeholder="Your Message"
                className="w-full px-4 py-3 rounded-lg bg-gray-900/50 border border-white/10 
                          focus:ring-2 focus:ring-violet-500 focus:border-transparent text-white
                          placeholder:text-gray-400"
              ></textarea>
              <button className="w-full bg-gradient-to-r from-violet-600 to-cyan-600 text-white 
                               px-8 py-4 rounded-xl font-medium text-lg shadow-lg 
                               shadow-violet-500/30 hover:shadow-violet-500/50 transition-all">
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