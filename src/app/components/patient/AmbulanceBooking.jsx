'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiTruck, FiMapPin, FiCalendar } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AmbulanceBooking = () => {
  const [availableAmbulances, setAvailableAmbulances] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [formData, setFormData] = useState({
    bookingType: 'urgent',
    pickupLocation: '',
    dropLocation: '',
    scheduledTime: '',
    patientCondition: '',
    additionalNotes: '',
    ambulanceId: ''
  });

  useEffect(() => {
    fetchAvailableAmbulances();
    fetchUserBookings();
  }, []);

  const fetchAvailableAmbulances = async () => {
    try {
      const response = await axios.get('/api/ambulances/available');
      setAvailableAmbulances(response.data);
    } catch (error) {
      toast.error('Failed to fetch available ambulances');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      const response = await axios.get('/api/ambulances/bookings/user');
      setUserBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/ambulances/bookings', formData);
      toast.success('Ambulance booked successfully');
      setShowBookingModal(false);
      fetchAvailableAmbulances();
      fetchUserBookings();
    } catch (error) {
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

  const BookingModal = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
      >
        <h3 className="text-xl font-bold text-gray-100 mb-4">Book an Ambulance</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Booking Type</label>
            <select
              value={formData.bookingType}
              onChange={(e) => setFormData({...formData, bookingType: e.target.value})}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
              required
            >
              <option value="urgent">Urgent</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          {formData.bookingType === 'scheduled' && (
            <div>
              <label className="block text-sm font-medium text-gray-300">Scheduled Time</label>
              <input
                type="datetime-local"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({...formData, scheduledTime: e.target.value})}
                className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300">Pickup Location</label>
            <input
              type="text"
              value={formData.pickupLocation}
              onChange={(e) => setFormData({...formData, pickupLocation: e.target.value})}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
              required
              placeholder="Enter pickup address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Drop Location</label>
            <input
              type="text"
              value={formData.dropLocation}
              onChange={(e) => setFormData({...formData, dropLocation: e.target.value})}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
              required
              placeholder="Enter destination address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Patient's Condition</label>
            <textarea
              value={formData.patientCondition}
              onChange={(e) => setFormData({...formData, patientCondition: e.target.value})}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
              rows="3"
              placeholder="Describe the patient's condition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Additional Notes</label>
            <textarea
              value={formData.additionalNotes}
              onChange={(e) => setFormData({...formData, additionalNotes: e.target.value})}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
              rows="2"
              placeholder="Any additional information"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Select Ambulance Type</label>
            <select
              value={formData.ambulanceId}
              onChange={(e) => setFormData({...formData, ambulanceId: e.target.value})}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 mt-1"
              required
            >
              <option value="">Select an ambulance</option>
              {availableAmbulances.map((ambulance) => (
                <option key={ambulance._id} value={ambulance._id}>
                  {ambulance.vehicleType} - {ambulance.vehicleNumber}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={() => setShowBookingModal(false)}
              className="px-4 py-2 text-gray-400 hover:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-lg"
            >
              Book Ambulance
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Ambulance Services</h2>
        <button
          onClick={() => setShowBookingModal(true)}
          className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white px-4 py-2 rounded-lg"
        >
          Book Ambulance
        </button>
      </div>

      {/* User's Bookings */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-100">Your Bookings</h3>
        <div className="grid gap-4">
          {userBookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-2">
                    <FiTruck className="text-violet-400" />
                    <span className="text-gray-100">
                      {booking.ambulanceId.vehicleNumber} ({booking.ambulanceId.vehicleType})
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center text-sm text-gray-400">
                      <FiMapPin className="mr-2" />
                      From: {booking.pickupLocation.address}
                    </div>
                    <div className="flex items-center text-sm text-gray-400">
                      <FiMapPin className="mr-2" />
                      To: {booking.dropLocation.address}
                    </div>
                    {booking.scheduledTime && (
                      <div className="flex items-center text-sm text-gray-400">
                        <FiCalendar className="mr-2" />
                        {new Date(booking.scheduledTime).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
              
              {booking.status === 'pending' && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => handleCancel(booking._id)}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Cancel Booking
                  </button>
                </div>
              )}
            </div>
          ))}
          {userBookings.length === 0 && (
            <p className="text-gray-400 text-center py-4">No bookings found</p>
          )}
        </div>
      </div>

      {showBookingModal && <BookingModal />}
    </div>
  );
};

export default AmbulanceBooking;
