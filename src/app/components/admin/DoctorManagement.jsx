'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiEye, FiX, FiCalendar, FiDollarSign, FiClock } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AddDoctorModal = ({ onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    experience: 0,
    qualifications: [{ degree: '', institution: '', year: '' }],
    consultationFee: 0,
    availabilitySchedule: [
      {
        day: 'Monday',
        slots: [{ startTime: '09:00', endTime: '17:00' }]
      }
    ]
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/admin/doctors', formData);
      if (response.data.success) {
        toast.success('Doctor added successfully');
        onClose(true); // true indicates refresh needed
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add doctor');
    }
  };

  const addQualification = () => {
    setFormData({
      ...formData,
      qualifications: [...formData.qualifications, { degree: '', institution: '', year: '' }]
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-xl font-bold mb-6 text-gray-900">Add New Doctor</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {/* Qualifications Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-700">Qualifications</label>
              <button
                type="button"
                onClick={addQualification}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Add More
              </button>
            </div>
            {formData.qualifications.map((qual, index) => (
              <div key={index} className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                <input
                  placeholder="Degree"
                  value={qual.degree}
                  onChange={(e) => {
                    const newQuals = [...formData.qualifications];
                    newQuals[index].degree = e.target.value;
                    setFormData({...formData, qualifications: newQuals});
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
                <input
                  placeholder="Institution"
                  value={qual.institution}
                  onChange={(e) => {
                    const newQuals = [...formData.qualifications];
                    newQuals[index].institution = e.target.value;
                    setFormData({...formData, qualifications: newQuals});
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="number"
                  placeholder="Year"
                  value={qual.year}
                  onChange={(e) => {
                    const newQuals = [...formData.qualifications];
                    newQuals[index].year = e.target.value;
                    setFormData({...formData, qualifications: newQuals});
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
              <input
                type="number"
                value={formData.experience}
                onChange={(e) => setFormData({...formData, experience: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee (₹)</label>
              <input
                type="number"
                value={formData.consultationFee}
                onChange={(e) => setFormData({...formData, consultationFee: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add Doctor
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default function DoctorManagement() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      console.log('Fetching doctors...');
      
      const response = await axios.get('/api/admin/doctors');
      console.log('Doctors data:', response.data);
      
      setDoctors(response.data || []);
    } catch (error) {
      console.error('Fetch error details:', {
        message: error.message,
        response: error.response?.data
      });
      toast.error('Failed to fetch doctors: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (doctorId) => {
    if (!window.confirm('Are you sure you want to delete this doctor?')) return;

    try {
      await axios.delete(`/api/admin/doctors/${doctorId}`);
      toast.success('Doctor deleted successfully');
      fetchDoctors();
    } catch (error) {
      toast.error('Failed to delete doctor');
    }
  };

  const onModalClose = (refresh = false) => {
    setShowAddModal(false);
    if (refresh) {
      fetchDoctors();
    }
  };

  const DoctorDetailsModal = ({ doctor, onClose }) => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900">Doctor Details</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{doctor.name}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Specialization</label>
              <p className="text-gray-900">{doctor.specialization}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Experience</label>
              <p className="text-gray-900">{doctor.experience} years</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Consultation Fee</label>
              <p className="text-gray-900">₹{doctor.consultationFee}</p>
            </div>
          </div>

          {/* Qualifications */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Qualifications</h4>
            <div className="grid grid-cols-1 gap-3">
              {doctor.qualifications?.map((qual, index) => (
                <div key={index} className="bg-blue-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900">{qual.degree}</p>
                  <p className="text-gray-700 mt-1">
                    {qual.institution} • {qual.year}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Availability Schedule</h4>
            <div className="grid grid-cols-2 gap-4">
              {doctor.availabilitySchedule?.map((schedule, index) => (
                <div key={index} className="bg-green-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900 mb-2">{schedule.day}</p>
                  <div className="space-y-1">
                    {schedule.slots?.map((slot, idx) => (
                      <p key={idx} className="text-gray-700 flex items-center">
                        <FiClock className="mr-2 h-4 w-4 text-green-600" />
                        {slot.startTime} - {slot.endTime}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ratings */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Ratings & Reviews</h4>
            <div className="flex items-center">
              <span className="text-2xl font-bold text-gray-900">
                {doctor.averageRating?.toFixed(1)}
              </span>
              <span className="text-yellow-500 ml-2 text-2xl">⭐</span>
              <span className="text-gray-700 ml-2">Average Rating</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );

  const DoctorCard = ({ doctor }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg text-gray-900">{doctor.name}</h3>
          <p className="text-sm text-gray-600 font-medium">{doctor.specialization}</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => {
              setSelectedDoctor(doctor);
              setShowModal(true);
            }}
            className="text-blue-600 hover:text-blue-800"
          >
            <FiEye className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDelete(doctor._id)}
            className="text-red-600 hover:text-red-800"
          >
            <FiTrash2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center text-sm text-gray-700">
          <FiCalendar className="mr-2 text-blue-600" />
          <span>{doctor.experience} years experience</span>
        </div>
        <div className="flex items-center text-sm text-gray-700">
          <FiDollarSign className="mr-2 text-green-600" />
          <span>₹{doctor.consultationFee} consultation fee</span>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Doctor Management</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <FiPlus />
          <span>Add Doctor</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}

      {showAddModal && <AddDoctorModal onClose={onModalClose} />}
      {showModal && selectedDoctor && (
        <DoctorDetailsModal
          doctor={selectedDoctor}
          onClose={() => {
            setShowModal(false);
            setSelectedDoctor(null);
          }}
        />
      )}
    </div>
  );
}
