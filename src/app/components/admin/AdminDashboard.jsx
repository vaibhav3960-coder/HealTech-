'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  FiHome, FiUsers, FiCalendar, FiUserPlus, 
  FiLogOut, FiMenu, FiX, FiBell, FiSettings,
  FiPackage, FiMonitor, FiFileText 
} from 'react-icons/fi';
import { GiBed } from 'react-icons/gi'; // Using GiBed instead of FiBed which doesn't exist
import AdminOverview from './AdminOverview';
import DoctorManagement from './DoctorManagement';
import UserManagement from './UserManagement';
import AppointmentManagement from './AppointmentManagement';
import InventoryManagement from './InventoryManagement';
import BedManagement from './BedManagement';
import MedicalRecords from './MedicalRecords';

const AdminDashboard = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSignOut = async () => {
    try {
      const response = await fetch('/api/admin/signout', {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        // Use window.location for a hard redirect to clear all states
        window.location.href = '/admin/signin';
      }
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: FiHome },
    { id: 'doctors', label: 'Manage Doctors', icon: FiUserPlus },
    { id: 'users', label: 'Manage Users', icon: FiUsers },
    { id: 'appointments', label: 'Appointments', icon: FiCalendar },
    { id: 'medical-records', label: 'Medical Records', icon: FiFileText }, // Add this line
    { id: 'inventory', label: 'Inventory', icon: FiPackage },
    { id: 'beds', label: 'Bed Management', icon: GiBed }, // Updated to use GiBed
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview />;
      case 'doctors':
        return <DoctorManagement />;
      case 'users':
        return <UserManagement />;
      case 'appointments':
        return <AppointmentManagement />;
      case 'medical-records': // Add this case
        return <MedicalRecords />;
      case 'inventory':
        return <InventoryManagement />;
      case 'beds':
        return <BedManagement />;
      default:
        return <AdminOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: isSidebarOpen ? 0 : -300 }}
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white shadow-xl z-30`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Admin Panel
            </h1>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden">
              <FiX className="h-6 w-6" />
            </button>
          </div>
          
          <nav className="space-y-3">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 p-4 rounded-xl transition-all ${
                  activeTab === item.id
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'hover:bg-purple-50 text-gray-700 hover:text-purple-600'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <button 
          onClick={handleSignOut}
          className="absolute bottom-8 left-6 flex items-center space-x-3 text-gray-700 hover:text-red-600 transition-colors p-4 rounded-xl hover:bg-red-50 w-[calc(100%-48px)]"
        >
          <FiLogOut className="h-5 w-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-20">
          <div className="flex items-center justify-between p-6">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden text-gray-700 hover:text-purple-600"
            >
              <FiMenu className="h-6 w-6" />
            </button>

            <div className="flex items-center space-x-6">
              <button className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <FiBell className="h-6 w-6 text-gray-700" />
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center border-2 border-white">
                  3
                </span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center text-white font-medium">
                  A
                </div>
                <div className="hidden md:block">
                  <p className="font-medium text-gray-800">Admin User</p>
                  <p className="text-sm text-gray-600">Super Admin</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
