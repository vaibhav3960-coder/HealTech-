'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiClock, FiUser, FiUserPlus, FiCheck, FiX } from 'react-icons/fi';
import { GiBed } from 'react-icons/gi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showBedModal, setShowBedModal] = useState(false);
  const [showBedStatusModal, setShowBedStatusModal] = useState(false);
  const [bedStats, setBedStats] = useState(null);
  const [showPatientBedModal, setShowPatientBedModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [appointmentsPerPage] = useState(20);

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
    fetchBedStats();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/admin/appointments');
      setAppointments(response.data);
    } catch (error) {
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/doctors');
      setDoctors(response.data);
    } catch (error) {
      toast.error('Failed to fetch doctors');
    }
  };

  const fetchBedStats = async () => {
    try {
      const response = await axios.get('/api/beds');
      setBedStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch bed statistics');
    }
  };

  const handleStatusChange = async (appointmentId, newStatus, doctorId, datetime) => {
    try {
      await axios.put('/api/admin/appointments', {
        appointmentId,
        status: newStatus,
        doctorId,
        datetime
      });
      
      toast.success(`Appointment ${newStatus}`);
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update appointment');
      console.error('Error:', error);
    }
  };

  const handleBedAssign = async (appointmentId) => {
    try {
      const response = await axios.post('/api/admin/beds/assign', {
        appointmentId
      });
      
      toast.success('Bed assigned successfully');
      fetchAppointments();
      setShowBedModal(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to assign bed');
    }
  };

  const handleBedRelease = async (appointmentId) => {
    try {
      const response = await axios.post('/api/admin/beds/release', {
        appointmentId
      });
      
      toast.success('Bed released successfully');
      fetchAppointments();
      fetchBedStats();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to release bed');
    }
  };

  const handleApproveAppointment = async (appointmentId) => {
    try {
      await axios.put('/api/admin/appointments', {
        appointmentId,
        status: 'approved'
      });
      
      toast.success('Appointment approved');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to approve appointment');
    }
  };

  const indexOfLastAppointment = currentPage * appointmentsPerPage;
  const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage;
  const currentAppointments = appointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
  const totalPages = Math.ceil(appointments.length / appointmentsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const AppointmentModal = ({ appointment, onClose }) => {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
        >
          <h3 className="text-xl font-bold text-gray-100 mb-4">Approve Appointment</h3>
          <div className="space-y-4">
            <div className="bg-gray-700/50 p-4 rounded-lg">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Patient:</span>
                  <span className="text-gray-100">{appointment.patientId?.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Date:</span>
                  <span className="text-gray-100">
                    {new Date(appointment.timeSlot).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time:</span>
                  <span className="text-gray-100">
                    {new Date(appointment.timeSlot).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Type:</span>
                  <span className="text-gray-100 capitalize">{appointment.type}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-400 hover:text-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleApproveAppointment(appointment._id);
                  onClose();
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Approve Appointment
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  const BedAssignmentModal = ({ appointment, onClose }) => {
    const handleAssignBed = async () => {
      try {
        await handleBedAssign(appointment._id);
      } catch (error) {
        console.error('Bed assignment error:', error);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
        >
          <h3 className="text-xl font-bold text-gray-100 mb-4">Assign Bed</h3>
          <p className="text-gray-300 mb-6">
            Are you sure you want to assign a bed to {appointment.patientId?.fullName}?
          </p>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={handleAssignBed}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Assign Bed
            </button>
          </div>
        </motion.div>
      </div>
    );
  };

  const BedStatusModal = ({ onClose }) => {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-100">Bed Status Overview</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-300">
              <FiX className="h-5 w-5" />
            </button>
          </div>

          {bedStats ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400">Total Beds</div>
                  <div className="text-2xl font-bold text-gray-100">{bedStats.totalBeds}</div>
                </div>
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400">Available Beds</div>
                  <div className="text-2xl font-bold text-green-400">{bedStats.availableBeds}</div>
                </div>
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400">Beds In Use</div>
                  <div className="text-2xl font-bold text-blue-400">{bedStats.bedsInUse}</div>
                </div>
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400">Occupancy Rate</div>
                  <div className="text-2xl font-bold text-purple-400">
                    {((bedStats.bedsInUse / bedStats.totalBeds) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-gray-400">Capacity</span>
                  <span className="text-gray-300">
                    {bedStats.bedsInUse} / {bedStats.totalBeds} beds in use
                  </span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    style={{ width: `${(bedStats.bedsInUse / bedStats.totalBeds) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-400">
              Loading bed statistics...
            </div>
          )}
        </motion.div>
      </div>
    );
  };

  const PatientBedStatusModal = ({ appointment, onClose }) => {
    if (!appointment) return null;

    console.log('Bed Details in modal:', appointment.bedDetails); // Debug log

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-100">Patient Bed Details</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-300">
              <FiX className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-700/50 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-400">Patient:</span>
                <span className="text-gray-100 font-medium">
                  {appointment.patientId?.fullName || 'N/A'}
                </span>
              </div>

              {appointment.bedAssigned && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Status:</span>
                    <span className="px-2 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {appointment.bedDetails?.status || 'Occupied'}
                    </span>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={() => {
                        handleBedRelease(appointment._id);
                        onClose();
                      }}
                      className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Release Bed
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Appointment Management
        </h2>
        <button
          onClick={() => setShowBedStatusModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 text-gray-100 rounded-lg
                     hover:bg-gray-700/50 transition-colors border border-white/10"
        >
          <GiBed className="h-5 w-5" />
          <span>View Bed Status</span>
        </button>
      </div>
      
      {loading ? (
        <div className="flex justify-center">
          <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Patient</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Symptoms</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Doctor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {currentAppointments.map((appointment) => (
                    <tr key={appointment._id} className="hover:bg-gray-700/50">
                      <td className="px-6 py-4">
                        {appointment.patientId ? (
                          <>
                            <div className="text-sm font-medium text-gray-100">
                              {appointment.patientId.fullName || 'No Name'}
                            </div>
                            <div className="text-sm text-gray-400">
                              {appointment.patientId.email || 'No Email'}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Phone: {appointment.patientId.phone || 'N/A'}
                            </div>
                            <div className="text-xs text-gray-400">
                              ID: {appointment.patientId._id}
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-gray-500 italic bg-yellow-50 p-2 rounded">
                            ⚠️ Patient data unavailable - Please check database
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-100 capitalize">{appointment.type}</div>
                        <div className="text-xs text-gray-400">
                          {new Date(appointment.timeSlot).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(appointment.timeSlot).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          {appointment.symptoms && appointment.symptoms.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {appointment.symptoms.map((symptom, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                                >
                                  {symptom}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">No symptoms listed</span>
                          )}
                          {appointment.reason && (
                            <div className="mt-1 text-sm text-gray-600">
                              Reason: {appointment.reason}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium 
                            ${appointment.status === 'approved' ? 'bg-green-100 text-green-800' : 
                              appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
                              'bg-blue-100 text-blue-800'}`}
                          >
                            {appointment.status}
                          </span>
                          {/* Add bed info button */}
                          {appointment.bedAssigned && (
                            <button
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setShowPatientBedModal(true);
                              }}
                              className="p-1 hover:bg-gray-700 rounded"
                              title="View Bed Details"
                            >
                              <GiBed className="h-4 w-4 text-blue-400" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-100">
                          {appointment.doctorId ? `${appointment.doctorId.name}` : 'Not assigned'}
                        </div>
                        {appointment.doctorId && (
                          <div className="text-xs text-gray-400">
                            {appointment.doctorId.specialization}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          {appointment?.status === 'approved' && !appointment.bedAssigned && (
                            <button
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setShowBedModal(true);
                              }}
                              className="text-green-600 hover:text-green-900"
                              title="Assign Bed"
                            >
                              <GiBed className="h-5 w-5" />
                            </button>
                          )}
                          {appointment?.status !== 'cancelled' && appointment?.status !== 'completed' && (
                            <>
                              {appointment?.status === 'pending' && (
                                <button
                                  onClick={() => {
                                    setSelectedAppointment(appointment);
                                    setShowModal(true);
                                  }}
                                  className="text-blue-600 hover:text-blue-900"
                                  title="Approve Appointment"
                                >
                                  <FiCheck className="h-5 w-5" />
                                </button>
                              )}
                              <button
                                onClick={() => handleStatusChange(appointment._id, 'cancelled')}
                                className="text-red-600 hover:text-red-900"
                              >
                                <FiX className="h-5 w-5" />
                              </button>
                              {appointment?.status === 'approved' && (
                                <button
                                  onClick={() => handleStatusChange(appointment._id, 'completed')}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  <FiCheck className="h-5 w-5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add pagination controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 py-4">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-lg ${
                  currentPage === 1
                    ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                } border border-white/10`}
              >
                Previous
              </button>
              
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index + 1}
                  onClick={() => paginate(index + 1)}
                  className={`px-3 py-1 rounded-lg ${
                    currentPage === index + 1
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                  } border border-white/10`}
                >
                  {index + 1}
                </button>
              ))}
              
              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-lg ${
                  currentPage === totalPages
                    ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                } border border-white/10`}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {showModal && selectedAppointment && (
        <AppointmentModal
          appointment={selectedAppointment}
          onClose={() => {
            setShowModal(false);
            setSelectedAppointment(null);
          }}
        />
      )}

      {showBedModal && selectedAppointment && (
        <BedAssignmentModal
          appointment={selectedAppointment}
          onClose={() => {
            setShowBedModal(false);
            setSelectedAppointment(null);
          }}
        />
      )}

      {showBedStatusModal && (
        <BedStatusModal onClose={() => setShowBedStatusModal(false)} />
      )}

      {showPatientBedModal && selectedAppointment && (
        <PatientBedStatusModal
          appointment={selectedAppointment}
          onClose={() => {
            setShowPatientBedModal(false);
            setSelectedAppointment(null);
          }}
        />
      )}
    </div>
  );
}