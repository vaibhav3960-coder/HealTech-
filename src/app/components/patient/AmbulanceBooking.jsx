'use client';
import React, { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiTruck, FiMapPin, FiCalendar, FiPlus } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Separate Modal into a memoized component
const BookingModalContent = memo(({ onClose, onSubmit, availableAmbulances }) => {
  const [formData, setFormData] = useState({
    bookingType: 'urgent',
    pickupLocation: {
      address: '',
      lat: null,
      lng: null
    },
    dropLocation: {
      address: '',
      lat: null,
      lng: null
    },
    scheduledTime: '',
    patientCondition: '',
    additionalNotes: '',
    ambulanceId: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      // Handle nested objects (locations)
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/70 backdrop-blur-xl border border-gray-100 rounded-xl p-6 w-full max-w-md 
                   relative max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-4">Book an Ambulance</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Booking Type</label>
            <select
              name="bookingType"
              value={formData.bookingType}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
              required
            >
              <option value="urgent">Urgent</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          {formData.bookingType === 'scheduled' && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Scheduled Time</label>
              <input
                type="datetime-local"
                name="scheduledTime"
                value={formData.scheduledTime}
                onChange={handleChange}
                className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
                required
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Pickup Location</label>
            <input
              type="text"
              name="pickupLocation.address"
              value={formData.pickupLocation.address}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
              required
              placeholder="Enter pickup address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Drop Location</label>
            <input
              type="text"
              name="dropLocation.address"
              value={formData.dropLocation.address}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
              required
              placeholder="Enter destination address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Patient's Condition</label>
            <textarea
              name="patientCondition"
              value={formData.patientCondition}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
              rows="3"
              placeholder="Please describe the patient's condition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Additional Notes</label>
            <textarea
              name="additionalNotes"
              value={formData.additionalNotes}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
              rows="2"
              placeholder="Any additional information (optional)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Select Ambulance</label>
            <select
              name="ambulanceId"
              value={formData.ambulanceId}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-50 border border-gray-100 p-3 text-gray-900"
              required
            >
              <option value="">Select an ambulance</option>
              {availableAmbulances.map((ambulance) => (
                <option key={ambulance._id} value={ambulance._id}>
                  {ambulance.vehicleType} Ambulance - {ambulance.vehicleNumber}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-lg 
                       hover:shadow-lg hover:shadow-blue-500/20 transition-all"
            >
              Book Ambulance
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
});

BookingModalContent.displayName = 'BookingModalContent';

const AmbulanceBooking = ({ onModalStateChange }) => {
  const [availableAmbulances, setAvailableAmbulances] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    fetchAvailableAmbulances();
    fetchUserBookings();
  }, []);

  useEffect(() => {
    if (onModalStateChange) {
      onModalStateChange(showBookingModal);
    }
  }, [showBookingModal, onModalStateChange]);

  const fetchWithCredentials = async (url) => {
    try {
      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json'
        },
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching from ${url}:`, error);
      throw error;
    }
  };

  const fetchAvailableAmbulances = async () => {
    try {
      const data = await fetchWithCredentials('/api/ambulances/available');
      setAvailableAmbulances(data);
    } catch (error) {
      toast.error('Failed to fetch available ambulances');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      const data = await fetchWithCredentials('/api/ambulances/bookings/user');
      setUserBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const response = await axios.post('/api/ambulances/bookings', formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.status === 201) {
        toast.success('Ambulance booked successfully');
        setShowBookingModal(false);
        fetchAvailableAmbulances();
        fetchUserBookings();
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.error || 'Failed to book ambulance');
    }
  };

  const handleCancel = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await axios.put(`/api/ambulances/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully');
      fetchUserBookings();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Ambulance Services</h2>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowBookingModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-600 
                     text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all"
        >
          <FiPlus className="h-5 w-5" />
          <span>Book Ambulance</span>
        </motion.button>
      </div>

      {/* User's Bookings */}
      <div className="bg-white/70 backdrop-blur-xl border border-gray-100 rounded-xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Your Bookings</h3>
        <div className="space-y-4">
          {userBookings.map((booking) => (
            <motion.div
              key={booking._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 
                       border border-gray-100 rounded-xl hover:bg-gray-50/70 transition-colors"
            >
              <div className="flex items-start space-x-4">
                <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <FiTruck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">
                    {booking.ambulanceId.vehicleType} - {booking.ambulanceId.vehicleNumber}
                  </h4>
                  <div className="mt-1 space-y-1">
                    <div className="flex items-center text-sm text-gray-500">
                      <FiMapPin className="mr-2 h-4 w-4" />
                      From: {booking.pickupLocation.address}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <FiMapPin className="mr-2 h-4 w-4" />
                      To: {booking.dropLocation.address}
                    </div>
                    {booking.scheduledTime && (
                      <div className="flex items-center text-sm text-gray-500">
                        <FiCalendar className="mr-2 h-4 w-4" />
                        {new Date(booking.scheduledTime).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex items-center space-x-3">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  booking.status === 'confirmed' ? 'bg-green-50 text-green-700' :
                  booking.status === 'in_progress' ? 'bg-blue-50 text-blue-700' :
                  booking.status === 'cancelled' ? 'bg-red-50 text-red-700' :
                  'bg-yellow-50 text-yellow-700'
                }`}>
                  {booking.status}
                </span>
                {booking.status === 'pending' && (
                  <button
                    onClick={() => handleCancel(booking._id)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {userBookings.length === 0 && (
            <p className="text-center py-8 text-gray-500">No bookings found</p>
          )}
        </div>
      </div>

      {showBookingModal && (
        <BookingModalContent
          onClose={() => setShowBookingModal(false)}
          onSubmit={handleSubmit}
          availableAmbulances={availableAmbulances}
        />
      )}
    </div>
  );
};

export default AmbulanceBooking;
