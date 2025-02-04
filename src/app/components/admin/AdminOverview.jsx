'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiUserPlus, FiCalendar, FiClock } from 'react-icons/fi';

const AdminOverview = () => {
  const stats = [
    { title: 'Total Patients', value: '1,234', icon: FiUsers, color: 'blue' },
    { title: 'Total Doctors', value: '48', icon: FiUserPlus, color: 'green' },
    { title: 'Appointments Today', value: '28', icon: FiCalendar, color: 'purple' },
    { title: 'Pending Requests', value: '12', icon: FiClock, color: 'orange' }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
          >
            <div className={`text-${stat.color}-600 mb-2`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-sm text-gray-600">{stat.title}</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((_, index) => (
            <div 
              key={index}
              className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <FiCalendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">New Appointment</p>
                  <p className="text-sm text-gray-500">2 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm">
                Pending
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
