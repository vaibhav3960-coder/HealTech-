'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiClock, FiAlertCircle, FiX, FiCheck, FiXCircle } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const RequestDetailsModal = ({ request, onClose, onUpdateStatus }) => {
  if (!request) return null;

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency': return 'text-red-400 bg-red-400/10';
      case 'urgent': return 'text-yellow-400 bg-yellow-400/10';
      default: return 'text-blue-400 bg-blue-400/10';
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await onUpdateStatus(request._id, newStatus);
      onClose();
    } catch (error) {
      toast.error('Failed to update request status');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-lg m-4"
      >
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-xl font-bold text-gray-100">Blood Request Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-300">
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Patient Information */}
          <div className="bg-gray-900/30 rounded-lg p-4 border border-white/5">
            <h4 className="text-violet-400 font-medium mb-3 flex items-center">
              <FiUser className="mr-2" /> Patient Information
            </h4>
            <div className="grid gap-3 text-sm">
              <div>
                <span className="text-gray-400">Name:</span>
                <span className="ml-2 text-gray-100">{request.patientName}</span>
              </div>
              <div>
                <span className="text-gray-400">Contact:</span>
                <span className="ml-2 text-gray-100">{request.patientContact}</span>
              </div>
              <div>
                <span className="text-gray-400">Email:</span>
                <span className="ml-2 text-gray-100">{request.patientEmail}</span>
              </div>
            </div>
          </div>

          {/* Request Details */}
          <div className="bg-gray-900/30 rounded-lg p-4 border border-white/5">
            <h4 className="text-violet-400 font-medium mb-3 flex items-center">
              <FiClock className="mr-2" /> Request Details
            </h4>
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Blood Type:</span>
                  <span className="ml-2 text-gray-100">{request.bloodType}</span>
                </div>
                <div>
                  <span className="text-gray-400">Units Required:</span>
                  <span className="ml-2 text-gray-100">{request.unitsRequired}</span>
                </div>
                <div>
                  <span className="text-gray-400">Required By:</span>
                  <span className="ml-2 text-gray-100">
                    {new Date(request.requiredBy).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Urgency:</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(request.urgency)}`}>
                    {request.urgency}
                  </span>
                </div>
              </div>
              
              <div className="text-sm">
                <span className="text-gray-400">Purpose:</span>
                <p className="mt-1 text-gray-100">{request.purpose}</p>
              </div>

              {request.notes && (
                <div className="text-sm">
                  <span className="text-gray-400">Additional Notes:</span>
                  <p className="mt-1 text-gray-100">{request.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {request.status === 'pending' && (
            <div className="flex justify-end space-x-3 border-t border-white/10 pt-6">
              <button
                onClick={() => handleStatusUpdate('rejected')}
                className="px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <span className="flex items-center">
                  <FiXCircle className="mr-2" />
                  Reject
                </span>
              </button>
              <button
                onClick={() => handleStatusUpdate('approved')}
                className="px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-lg"
              >
                <span className="flex items-center">
                  <FiCheck className="mr-2" />
                  Approve
                </span>
              </button>
            </div>
          )}
          
          {request.status === 'approved' && (
            <div className="flex justify-end border-t border-white/10 pt-6">
              <button
                onClick={() => handleStatusUpdate('completed')}
                className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg"
              >
                <span className="flex items-center">
                  <FiCheck className="mr-2" />
                  Mark as Completed
                </span>
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const BloodRequestManagement = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await axios.get('/api/admin/blood-requests');
      setRequests(response.data);
    } catch (error) {
      toast.error('Failed to fetch blood requests');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId, newStatus) => {
    try {
      await axios.put(`/api/admin/blood-requests/${requestId}`, { status: newStatus });
      toast.success('Request status updated successfully');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to update request status');
      throw error;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-400 bg-green-400/10';
      case 'rejected': return 'text-red-400 bg-red-400/10';
      case 'completed': return 'text-blue-400 bg-blue-400/10';
      default: return 'text-yellow-400 bg-yellow-400/10';
    }
  };

  const filteredRequests = filter === 'all' 
    ? requests 
    : requests.filter(req => req.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Blood Requests
        </h2>
        <div className="flex space-x-2">
          {['all', 'pending', 'approved', 'rejected', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
                ${filter === status 
                  ? 'bg-violet-600 text-white' 
                  : 'text-gray-400 hover:text-violet-400 hover:bg-white/5'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <div className="animate-spin h-8 w-8 border-b-2 border-violet-500 rounded-full" />
        </div>
      ) : (
        <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Blood Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Units</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Urgency</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Required By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredRequests.map((request) => (
                  <tr
                    key={request._id}
                    onClick={() => setSelectedRequest(request)}
                    className="hover:bg-white/5 cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-gray-100">{request.patientName}</div>
                        <div className="text-xs text-gray-400">{request.patientEmail}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">
                      {request.bloodType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">
                      {request.unitsRequired} units
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.urgency)}`}>
                        {request.urgency}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">
                      {new Date(request.requiredBy).toLocaleDateString()}
                    </td>
                  </tr>
                ))}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-400">
                      No blood requests found for the selected status
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
};

export default BloodRequestManagement;
