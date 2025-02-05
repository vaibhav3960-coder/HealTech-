'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiClock, FiUser } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const Appointments = () => {
  const [showBooking, setShowBooking] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  const [formData, setFormData] = useState({
    doctorId: '',
    timeSlot: '',
    reason: ''
  });

  useEffect(() => {
    fetchDoctors();
    fetchAppointments(activeTab);
  }, [activeTab]);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors');
      setDoctors(response.data);
    } catch (error) {
      toast.error('Failed to fetch doctors');
    }
  };

  const fetchAppointments = async (status) => {
    try {
      const response = await axios.get(`/api/appointments?status=${status}`);
      setAppointments(response.data);
    } catch (error) {
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/appointments', formData);
      toast.success('Appointment booked successfully');
      setShowBooking(false);
      fetchAppointments(activeTab);
      setFormData({ doctorId: '', timeSlot: '', reason: '' });
    } catch (error) {
      toast.error('Failed to book appointment');
    }
  };

  const BookingForm = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6"
    >
      <h3 className="text-xl font-bold mb-4">Book New Appointment</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Select Doctor</label>
          <select
            value={formData.doctorId}
            onChange={(e) => setFormData({...formData, doctorId: e.target.value})}
            className="w-full rounded-lg border-gray-200 p-3"
            required
          >
            <option value="">Choose a doctor</option>
            {doctors.map(doctor => (
              <option key={doctor._id} value={doctor._id}>
                Dr. {doctor.fullName} - {doctor.specialization}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Select Time Slot</label>
          <input
            type="datetime-local"
            value={formData.timeSlot}
            onChange={(e) => setFormData({...formData, timeSlot: e.target.value})}
            className="w-full rounded-lg border-gray-200 p-3"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Reason for Visit</label>
          <textarea
            value={formData.reason}
            onChange={(e) => setFormData({...formData, reason: e.target.value})}
            className="w-full rounded-lg border-gray-200 p-3"
            rows="3"
            required
          />
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => setShowBooking(false)}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Book Appointment
          </button>
        </div>
      </form>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Appointments</h2>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowBooking(!showBooking)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <FiCalendar className="h-5 w-5" />
          <span>Book Appointment</span>
        </motion.button>
      </div>

      {showBooking && <BookingForm />}

      {/* Appointments Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex space-x-4 mb-6">
          {['pending', 'approved', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium capitalize
                ${activeTab === tab 
                  ? 'bg-blue-50 text-blue-600' 
                  : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Appointment List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No {activeTab} appointments found
            </div>
          ) : (
            appointments.map((appointment) => (
              <motion.div
                key={appointment._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-4 hover:bg-blue-50/50 rounded-xl border border-gray-100"
              >
                <div className="flex items-center space-x-4">
                  <div className="h-16 w-16 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                    <FiUser className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">
                      Dr. {appointment.doctorId?.fullName}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {appointment.doctorId?.specialization}
                    </p>
                    <div className="flex items-center space-x-3 mt-1">
                      <div className="flex items-center text-sm text-gray-500">
                        <FiCalendar className="h-4 w-4 mr-1" />
                        <span>
                          {new Date(appointment.timeSlot).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <FiClock className="h-4 w-4 mr-1" />
                        <span>
                          {new Date(appointment.timeSlot).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm
                    ${appointment.status === 'approved' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'}`}>
                    {appointment.status}
                  </span>
                  {appointment.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(appointment._id)}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Appointments;
