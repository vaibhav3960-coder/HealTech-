'use client';
import React, { useState } from 'react';
import { FiEdit, FiUser, FiMail, FiPhone, FiCalendar } from 'react-icons/fi';

const Profile = ({ dashboardData }) => {
  const [isEditing, setIsEditing] = useState(false);

  if (!dashboardData) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-md p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
          >
            <FiEdit className="w-5 h-5" />
            <span>{isEditing ? 'Save Changes' : 'Edit Profile'}</span>
          </button>
        </div>

        <div className="space-y-6">
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
            <div className="h-20 w-20 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
              <FiUser className="h-10 w-10 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">{dashboardData.fullname}</h3>
              <p className="text-gray-600">Patient</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-gray-600">
                <FiMail className="w-5 h-5" />
                <span>Email</span>
              </div>
              <input
                type="email"
                value={dashboardData.email}
                disabled={!isEditing}
                className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-gray-600">
                <FiPhone className="w-5 h-5" />
                <span>Phone</span>
              </div>
              <input
                type="tel"
                value={dashboardData.phone || 'Not provided'}
                disabled={!isEditing}
                className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200"
              />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6 mt-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Account Summary</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl">
                <div className="text-gray-600">Upcoming Appointments</div>
                <div className="text-2xl font-bold text-gray-800">{dashboardData.upcomingAppointments}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl">
                <div className="text-gray-600">Past Appointments</div>
                <div className="text-2xl font-bold text-gray-800">{dashboardData.pastAppointments}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl">
                <div className="text-gray-600">Medical Records</div>
                <div className="text-2xl font-bold text-gray-800">{dashboardData.medicalRecords}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl">
                <div className="text-gray-600">Prescriptions</div>
                <div className="text-2xl font-bold text-gray-800">{dashboardData.prescriptions}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
