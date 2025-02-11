'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiClock, FiUser } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { checkAndUpdatePastAppointments } from '@/app/utils/checkAppointments';

const Appointments = () => {
  const [showBooking, setShowBooking] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  const [formData, setFormData] = useState({
    doctorId: '',
    timeSlot: '',
    reason: '',
    type: 'regular',
    symptoms: [],
    notes: ''
  });

  useEffect(() => {
    console.log('Component mounted, fetching doctors...'); // Debug log
    fetchDoctors();
    fetchAppointments(activeTab);
  }, [activeTab]);

  const fetchDoctors = async () => {
    try {
      console.log('Fetching doctors...'); // Debug log
      const response = await axios.get('/api/doctors');
      console.log('Doctors API response:', response.data); // Debug log

      if (Array.isArray(response.data)) {
        setDoctors(response.data);
        console.log('Doctors set in state:', response.data); // Debug log
      } else {
        console.error('Invalid doctors data format:', response.data);
        toast.error('Invalid doctors data received');
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error('Failed to fetch doctors');
    }
  };

  const fetchAppointments = async (status) => {
    try {
      setLoading(true);
      console.log('Fetching appointments with status:', status);
      
      const response = await axios.get(`/api/appointments?status=${status}`, {
        withCredentials: true // Important for sending cookies
      });
      
      console.log('Raw response:', response);

      if (response.data) {
        if (Array.isArray(response.data)) {
          console.log(`Fetched ${response.data.length} ${status} appointments`);
          setAppointments(response.data);
        } else {
          console.error('Invalid data format received:', response.data);
          setAppointments([]);
          toast.error('Invalid data format received');
        }
      } else {
        console.error('No data received');
        setAppointments([]);
        toast.error('No data received');
      }
    } catch (error) {
      console.error('Appointment fetch error:', error);
      console.error('Error details:', error.response?.data || error.message);
      setAppointments([]);
      toast.error(error.response?.data?.error || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchAppointments(activeTab);
  }, [activeTab]);

  useEffect(() => {
    const checkAppointments = async () => {
      try {
        await checkAndUpdatePastAppointments();
        fetchAppointments(activeTab);
      } catch (error) {
        console.error('Error checking appointments:', error);
      }
    };

    // Check appointments when component mounts and every 5 minutes
    checkAppointments();
    const interval = setInterval(checkAppointments, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (submitData) => {
    try {
      if (!submitData.doctorId || !submitData.timeSlot || !submitData.reason) {
        toast.error('Please fill all required fields');
        return;
      }

      const response = await axios.post('/api/appointments', {
        ...submitData,
        timeSlot: new Date(submitData.timeSlot).toISOString(),
      }, {
        withCredentials: true // Important for sending cookies
      });

      toast.success('Appointment booked successfully');
      setShowBooking(false);
      fetchAppointments(activeTab);
      setFormData({ doctorId: '', timeSlot: '', reason: '', type: 'regular', symptoms: [], notes: '' });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to book appointment');
    }
  };

  const handleReasonChange = (e) => {
    e.preventDefault(); // Prevent form submission
    setFormData({
      ...formData,
      reason: e.target.value
    });
  };

  const handleCancel = async (appointmentId) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}`, {
        status: 'cancelled'
      });
      toast.success('Appointment cancelled successfully');
      fetchAppointments(activeTab);
    } catch (error) {
      console.error('Cancel error:', error);
      toast.error('Failed to cancel appointment');
    }
  };

  const BookingForm = () => {
    // Move these states up to prevent resets
    const [localFormData, setLocalFormData] = useState({
      doctorId: '',
      timeSlot: '',
      selectedDate: '',
      type: 'regular',
      reason: '',
      notes: '',
      symptoms: []
    });
    const [availableSlots, setAvailableSlots] = useState([]);

    const fetchAvailableSlots = async (doctorId, date) => {
      try {
        if (!doctorId || !date) return;
        
        const response = await axios.get(`/api/doctors/${doctorId}/availability?date=${date}`);
        if (response.data.availableSlots) {
          setAvailableSlots(response.data.availableSlots);
        } else {
          setAvailableSlots([]);
          toast.info('No available slots for selected date');
        }
      } catch (error) {
        console.error('Error fetching slots:', error);
        setAvailableSlots([]);
        toast.error('Failed to fetch available slots');
      }
    };

    const handleDoctorChange = (e) => {
      e.preventDefault();
      const newDoctorId = e.target.value;
      setLocalFormData(prev => ({
        ...prev,
        doctorId: newDoctorId,
        timeSlot: '' // Only reset timeSlot when doctor changes
      }));
      if (localFormData.selectedDate) {
        fetchAvailableSlots(newDoctorId, localFormData.selectedDate);
      }
    };

    const handleDateChange = (e) => {
      e.preventDefault();
      const newDate = e.target.value;
      setLocalFormData(prev => ({
        ...prev,
        selectedDate: newDate,
        timeSlot: '' // Reset timeSlot when date changes
      }));
      if (localFormData.doctorId) {
        fetchAvailableSlots(localFormData.doctorId, newDate);
      }
    };

    const handleTimeSlotChange = (e) => {
      e.preventDefault();
      setLocalFormData(prev => ({
        ...prev,
        timeSlot: e.target.value
      }));
    };

    const handleTypeChange = (e) => {
      e.preventDefault();
      setLocalFormData(prev => ({
        ...prev,
        type: e.target.value
      }));
    };

    const handleFormChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    };

    const handleSymptomAdd = (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) {
        e.preventDefault(); // Prevent form submission on Enter
        const newSymptom = e.target.value.trim();
        if (!formData.symptoms.includes(newSymptom)) {  // Prevent duplicate symptoms
          setFormData(prev => ({
            ...prev,
            symptoms: [...prev.symptoms, newSymptom]
          }));
        }
        e.target.value = '';
      }
    };

    const handleKeyDown = (e) => {
      // Prevent form submission on Enter key for all inputs
      if (e.key === 'Enter') {
        e.preventDefault();
      }
    };

    const handleSubmitForm = (e) => {
      e.preventDefault();
      handleSubmit(localFormData);
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6"
      >
        <h3 className="text-xl font-bold mb-4 text-gray-800">Book New Appointment</h3>
        <form onSubmit={handleSubmitForm} onKeyDown={handleKeyDown} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Doctor Selection */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Select Doctor</label>
            <select
              name="doctorId"
              value={localFormData.doctorId}
              onChange={handleDoctorChange}
              className="w-full rounded-lg border-gray-200 p-3"
              required
            >
              <option value="">Choose a doctor</option>
              {doctors.map(doctor => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.specialization} (₹{doctor.consultationFee})
                </option>
              ))}
            </select>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium mb-1">Select Date</label>
            <input
              type="date"
              value={localFormData.selectedDate}
              onChange={handleDateChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full rounded-lg border-gray-200 p-3"
              required
            />
          </div>

          {/* Time Slot Selection */}
          <div>
            <label className="block text-sm font-medium mb-1">Select Time Slot</label>
            <select
              name="timeSlot"
              value={localFormData.timeSlot}
              onChange={handleTimeSlotChange}
              className="w-full rounded-lg border-gray-200 p-3"
              required
              disabled={!availableSlots.length}
            >
              <option value="">Choose a time slot</option>
              {availableSlots.map((slot, index) => (
                <option 
                  key={index} 
                  value={`${localFormData.selectedDate}T${slot.startTime}`}
                >
                  {slot.startTime} - {slot.endTime}
                </option>
              ))}
            </select>
            {!availableSlots.length && localFormData.selectedDate && localFormData.doctorId && (
              <p className="text-sm text-red-500 mt-1">No available slots for this date</p>
            )}
          </div>

          {/* Appointment Type */}
          <div>
            <label className="block text-sm font-medium mb-1">Appointment Type</label>
            <select
              name="type"
              value={localFormData.type}
              onChange={handleTypeChange}
              className="w-full rounded-lg border-gray-200 p-3"
              required
            >
              <option value="regular">Regular Checkup</option>
              <option value="followup">Follow-up</option>
              <option value="emergency">Emergency</option>
              <option value="consultation">Consultation</option>
            </select>
          </div>

          {/* Symptoms */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Symptoms</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.symptoms.map((symptom, index) => (
                <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center">
                  {symptom}
                  <button
                    type="button" // Explicitly set button type
                    onClick={(e) => {
                      e.preventDefault(); // Prevent any form submission
                      setFormData(prev => ({
                        ...prev,
                        symptoms: prev.symptoms.filter((_, i) => i !== index)
                      }));
                    }}
                    className="ml-2 text-blue-500 hover:text-blue-700"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              placeholder="Enter symptom and press Enter"
              className="w-full rounded-lg border-gray-200 p-3"
              onKeyDown={handleSymptomAdd}
            />
          </div>

          {/* Reason */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Reason for Visit</label>
            <input
              type="text"
              value={localFormData.reason}
              onChange={(e) => setLocalFormData(prev => ({
                ...prev,
                reason: e.target.value
              }))}
              className="w-full rounded-lg border-gray-200 p-3"
              required
              placeholder="Please describe your reason for visiting"
            />
          </div>

          {/* Additional Notes */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Additional Notes (Optional)</label>
            <input
              type="text"
              value={localFormData.notes}
              onChange={(e) => setLocalFormData(prev => ({
                ...prev,
                notes: e.target.value
              }))}
              className="w-full rounded-lg border-gray-200 p-3"
              placeholder="Any additional information you'd like to provide"
            />
          </div>

          <div className="md:col-span-2 flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={() => setShowBooking(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <FiCalendar className="h-5 w-5" />
              <span>Book Appointment</span>
            </button>
          </div>
        </form>
      </motion.div>
    );
  };

  const renderAppointments = () => {
    if (loading) {
      return <div className="text-center py-8">Loading appointments...</div>;
    }

    if (!appointments.length) {
      return (
        <div className="text-center py-8 text-gray-500">
          No {activeTab} appointments found
        </div>
      );
    }

    return appointments.map((appointment) => (
      <motion.div
        key={appointment._id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 hover:bg-blue-50/50 rounded-xl border border-gray-100 space-y-4 sm:space-y-0"
      >
        <div className="flex items-start space-x-4">
          <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-xl bg-blue-100 flex-shrink-0 flex items-center justify-center text-blue-600">
            <FiUser className="h-6 w-6 sm:h-8 sm:w-8" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-gray-800 truncate">
              {appointment.doctorId?.name || 'Pending Assignment'}
            </h4>
            <p className="text-sm text-gray-600">
              {appointment.doctorId?.specialization || 'Specialization Not Available'}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <div className="flex items-center text-sm text-gray-500">
                <FiCalendar className="h-4 w-4 mr-1" />
                <span className="whitespace-nowrap">
                  {new Date(appointment.timeSlot).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <FiClock className="h-4 w-4 mr-1" />
                <span>
                  {new Date(appointment.timeSlot).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end space-x-3">
          <span className={`px-3 py-1 rounded-full text-sm whitespace-nowrap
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
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <h2 className="text-2xl font-bold text-gray-800">Appointments</h2>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowBooking(!showBooking)}
          className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
        >
          <FiCalendar className="h-5 w-5" />
          <span>Book Appointment</span>
        </motion.button>
      </div>

      {showBooking && <BookingForm />}

      {/* Appointments Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 border border-gray-100">
        <div className="overflow-x-auto">
          <div className="flex space-x-2 md:space-x-4 mb-6">
            {['pending', 'approved', 'completed', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 md:px-4 py-2 rounded-lg font-medium capitalize text-sm md:text-base whitespace-nowrap
                  ${activeTab === tab 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Appointment List */}
        <div className="space-y-4">
          {renderAppointments()}
        </div>
      </div>
    </div>
  );
};

export default Appointments;
