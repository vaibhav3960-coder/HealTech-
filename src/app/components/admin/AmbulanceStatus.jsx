'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiTruck, FiUser, FiPhone, FiMapPin, FiClock, 
  FiCalendar, FiInfo, FiFileText, FiX 
} from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Detailed View Modal Component
const DetailModal = ({ ambulance, onClose }) => {
  if (!ambulance) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100]">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-xl font-bold text-gray-100">
            Ambulance Details
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-300 transition-colors"
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Vehicle Information */}
          <div className="bg-gray-900/30 rounded-lg p-4 border border-white/5">
            <h4 className="text-violet-400 font-medium mb-3 flex items-center">
              <FiTruck className="mr-2" /> Vehicle Information
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Vehicle Number</p>
                <p className="text-gray-100">{ambulance.vehicleNumber}</p>
              </div>
              <div>
                <p className="text-gray-400">Vehicle Type</p>
                <p className="text-gray-100">{ambulance.vehicleType}</p>
              </div>
              <div>
                <p className="text-gray-400">License Number</p>
                <p className="text-gray-100">{ambulance.licenseNumber}</p>
              </div>
              <div>
                <p className="text-gray-400">Status</p>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  ambulance.status === 'on_duty' 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : ambulance.status === 'maintenance'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {ambulance.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Driver Information */}
          <div className="bg-gray-900/30 rounded-lg p-4 border border-white/5">
            <h4 className="text-violet-400 font-medium mb-3 flex items-center">
              <FiUser className="mr-2" /> Driver Information
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Driver Name</p>
                <p className="text-gray-100">{ambulance.driverName}</p>
              </div>
              <div>
                <p className="text-gray-400">Contact Number</p>
                <p className="text-gray-100">{ambulance.driverContact}</p>
              </div>
            </div>
          </div>

          {/* Patient Information - New Section */}
          {ambulance.currentBooking && (
            <>
              <div className="bg-gray-900/30 rounded-lg p-4 border border-white/5">
                <h4 className="text-violet-400 font-medium mb-3 flex items-center">
                  <FiUser className="mr-2" /> Patient Information
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Full Name</p>
                    <p className="text-gray-100">{ambulance.currentBooking.patientName}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Age / Gender</p>
                    <p className="text-gray-100">
                      {ambulance.currentBooking.patientAge} years / {ambulance.currentBooking.patientGender}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Contact</p>
                    <p className="text-gray-100">{ambulance.currentBooking.patientContact}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Email</p>
                    <p className="text-gray-100">{ambulance.currentBooking.patientEmail}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-400">Address</p>
                    <p className="text-gray-100">{ambulance.currentBooking.patientAddress}</p>
                  </div>
                </div>
              </div>

              {/* Booking Details - Enhanced Section */}
              <div className="bg-gray-900/30 rounded-lg p-4 border border-white/5">
                <h4 className="text-violet-400 font-medium mb-3 flex items-center">
                  <FiFileText className="mr-2" /> Booking Details
                </h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Booking Status</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        ambulance.currentBooking.bookingStatus === 'confirmed' ? 'bg-green-100 text-green-800' :
                        ambulance.currentBooking.bookingStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {ambulance.currentBooking.bookingStatus}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-400">Booking Type</p>
                      <p className="text-gray-100 capitalize">{ambulance.currentBooking.bookingType}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-gray-400">Patient's Condition</p>
                      <p className="text-gray-100">{ambulance.currentBooking.patientCondition || 'Not specified'}</p>
                    </div>
                    {ambulance.currentBooking.additionalNotes && (
                      <div>
                        <p className="text-gray-400">Additional Notes</p>
                        <p className="text-gray-100">{ambulance.currentBooking.additionalNotes}</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Booked At</p>
                      <p className="text-gray-100">
                        {new Date(ambulance.currentBooking.bookingTime).toLocaleString()}
                      </p>
                    </div>
                    {ambulance.currentBooking.scheduledTime && (
                      <div>
                        <p className="text-gray-400">Scheduled For</p>
                        <p className="text-gray-100">
                          {new Date(ambulance.currentBooking.scheduledTime).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

// Main Component
const AmbulanceStatus = () => {
  const [activeAmbulances, setActiveAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'on_duty', 'maintenance'
  const [selectedAmbulance, setSelectedAmbulance] = useState(null);

  useEffect(() => {
    fetchActiveAmbulances();
    // Refresh every 30 seconds
    const interval = setInterval(fetchActiveAmbulances, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchActiveAmbulances = async () => {
    try {
      const response = await axios.get('/api/admin/ambulances/active');
      setActiveAmbulances(response.data);
    } catch (error) {
      toast.error('Failed to fetch ambulance status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'on_duty':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'maintenance':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-green-50 text-green-700 border-green-200';
    }
  };

  const filteredAmbulances = filter === 'all' 
    ? activeAmbulances 
    : activeAmbulances.filter(amb => amb.status === filter);

  console.log('Filtered ambulances:', filteredAmbulances); // Debug log

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Ambulance Status & Tracking
        </h2>
        
        <div className="flex space-x-2">
          {['all', 'on_duty', 'maintenance'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
                ${filter === status 
                  ? 'bg-violet-600 text-white' 
                  : 'text-gray-400 hover:text-violet-400 hover:bg-white/5'}`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <div className="animate-spin h-8 w-8 border-b-2 border-violet-500 rounded-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAmbulances.length > 0 ? (
            filteredAmbulances.map((ambulance) => (
              <motion.div
                key={ambulance._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-4 
                           hover:bg-gray-800/70 transition-all cursor-pointer"
                onClick={() => {
                  console.log('Selected ambulance:', ambulance); // Debug log
                  setSelectedAmbulance(ambulance);
                }}
              >
                {/* Basic Vehicle Info - Always Show */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 rounded-xl bg-violet-600/20 flex items-center justify-center">
                      <FiTruck className="h-6 w-6 text-violet-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-100">
                        {ambulance.vehicleNumber}
                      </h3>
                      <div className="text-sm text-gray-400">
                        <span>{ambulance.vehicleType} Ambulance</span>
                        <span className="mx-2">•</span>
                        <span>{ambulance.driverName}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(ambulance.status)}`}>
                    {ambulance.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Driver Info - Always Show */}
                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2 text-gray-300">
                      <FiPhone className="h-4 w-4" />
                      <span>{ambulance.driverContact}</span>
                    </div>
                    <span className="text-gray-400">License: {ambulance.licenseNumber}</span>
                  </div>
                </div>

                {/* Booking Info - Show Only if Available */}
                {ambulance.currentBooking && (
                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <div className="flex items-center space-x-2 text-gray-300">
                      <FiUser className="h-4 w-4" />
                      <span>Patient: {ambulance.currentBooking.patientName}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-300">
                      <FiPhone className="h-4 w-4" />
                      <span>Contact: {ambulance.currentBooking.patientContact}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-300">
                      <FiMapPin className="h-4 w-4" />
                      <span>From: {ambulance.currentBooking.pickupLocation?.address}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-300">
                      <FiMapPin className="h-4 w-4" />
                      <span>To: {ambulance.currentBooking.dropLocation?.address}</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button className="text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiInfo className="h-5 w-5" />
                    <span className="sr-only">View Details</span>
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-gray-400">
              No ambulances found {filter !== 'all' ? `with status: ${filter}` : ''}
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {selectedAmbulance && (
          <DetailModal
            ambulance={selectedAmbulance}
            onClose={() => setSelectedAmbulance(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AmbulanceStatus;
