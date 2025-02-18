'use client';
import React, { useState } from 'react';
import { FiEdit, FiUser, FiMail, FiPhone, FiCalendar } from 'react-icons/fi';

const Profile = ({ dashboardData }) => {
  const [isEditing, setIsEditing] = useState(false);

  if (!dashboardData) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">My Profile</h2>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center space-x-2 text-violet-400 hover:text-violet-300"
          >
            <FiEdit className="w-5 h-5" />
            <span>{isEditing ? 'Save Changes' : 'Edit Profile'}</span>
          </button>
        </div>

        <div className="space-y-6">
          <div className="flex items-center space-x-4 p-4 bg-gray-900/50 rounded-xl border border-white/10">
            <div className="h-20 w-20 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 flex items-center justify-center">
              <FiUser className="h-10 w-10 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-100">{dashboardData.fullname}</h3>
              <p className="text-gray-400">Patient</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: FiMail, label: 'Email', value: dashboardData.email },
              { icon: FiPhone, label: 'Phone', value: dashboardData.phone || 'Not provided' }
            ].map((field, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center space-x-2 text-gray-400">
                  <field.icon className="w-5 h-5" />
                  <span>{field.label}</span>
                </div>
                <input
                  type={field.label === 'Email' ? 'email' : 'text'}
                  value={field.value}
                  disabled={!isEditing}
                  className="w-full p-3 rounded-lg bg-gray-900/50 border border-white/10 text-gray-100 focus:ring-2 focus:ring-violet-500"
                />
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-6 mt-6">
            <h4 className="text-lg font-semibold text-gray-100 mb-4">Account Summary</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Upcoming Appointments', value: dashboardData.upcomingAppointments },
                { label: 'Past Appointments', value: dashboardData.pastAppointments },
                { label: 'Medical Records', value: dashboardData.medicalRecords }
              ].map((stat, index) => (
                <div key={index} className="bg-gray-900/50 p-4 rounded-xl border border-white/10">
                  <div className="text-gray-400">{stat.label}</div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
