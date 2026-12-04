'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/check-auth');
        const data = await response.json();
        setIsAuthenticated(data.authenticated);
        setUserData(data.user);
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch('/api/signout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      setIsAuthenticated(false);
      setUserData(null);
      router.push('/signin');
      router.refresh();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const scrollToSection = (sectionId) => {
    setIsOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80; // Height of the navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const navItems = [
    { label: 'Home', href: '/', isScroll: false },  // Changed from 'home' to '/' and isScroll to false
    { label: 'Specialties', href: 'specialties', isScroll: true },
    { label: 'Services', href: 'services', isScroll: true },
    { label: 'Facilities', href: 'facilities', isScroll: true },
    { label: 'Blog', href: '/blog', isScroll: false },
    { label: 'FAQs', href: '/faq', isScroll: false },
    { label: 'Contact', href: 'contact', isScroll: true },
  ];

  const handleNavigation = (item) => {
    setIsOpen(false);
    if (item.isScroll) {
      scrollToSection(item.href);
    }
  };

  const renderAuthButton = () => {
    if (isAuthenticated) {
      return (
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 
                     flex items-center justify-center text-white font-medium"
          >
            {userData?.fullname?.[0] || 'U'}
          </button>
          
          {showUserMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-1 border border-gray-100"
            >
              <button
                onClick={() =>
                  router.push(
                    ['admin', 'superadmin'].includes(userData?.role)
                      ? '/admin'
                      : '/dashboard'
                  )
                }
                className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                {['admin', 'superadmin'].includes(userData?.role)
                  ? 'Admin Panel'
                  : 'Dashboard'}
              </button>
              <button
                onClick={handleSignOut}
                className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
              >
                Sign Out
              </button>
            </motion.div>
          )}
        </div>
      );
    }

    return (
      <Link href="/signin">
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(37, 99, 235, 0.2)" }}
          whileTap={{ scale: 0.95 }}
          className="bg-gradient-to-r from-blue-600 to-violet-600 text-white px-6 py-2 rounded-xl
                   hover:shadow-lg transition-all"
        >
          Sign In
        </motion.button>
      </Link>
    );
  };

  return (
    <motion.nav
      initial={{ y: 0 }}
      animate={{ 
        y: isVisible ? 0 : -100,
        transition: {
          duration: 0.3,
          ease: 'easeInOut'
        }
      }}
      className="fixed w-full z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm"
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/">
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              HMS
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              item.isScroll ? (
                <button
                  key={item.label}
                  onClick={() => handleNavigation(item)}
                  className="text-gray-600 hover:text-blue-600 transition-colors relative group"
                >
                  {item.label}
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-600 to-violet-600 transform scale-x-0 group-hover:scale-x-100 transition-transform" />
                </button>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-gray-600 hover:text-blue-600 transition-colors relative group"
                >
                  {item.label}
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-600 to-violet-600 transform scale-x-0 group-hover:scale-x-100 transition-transform" />
                </Link>
              )
            ))}
            {renderAuthButton()}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-600 hover:text-blue-600"
          >
            {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-100"
          >
            <div className="container mx-auto px-6 py-4">
              <div className="flex flex-col space-y-4">
                {navItems.map((item) => (
                  item.isScroll ? (
                    <button
                      key={item.label}
                      onClick={() => handleNavigation(item)}
                      className="text-gray-600 hover:text-blue-600 transition-colors py-2 text-left"
                    >
                      {item.label}
                    </button>
                  ) : (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="text-gray-600 hover:text-blue-600 transition-colors py-2"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.label}
                    </Link>
                  )
                ))}
                {!isAuthenticated && (
                  <Link href="/signin">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white px-6 py-3 
                               rounded-xl hover:shadow-lg transition-all"
                    >
                      Sign In
                    </motion.button>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
