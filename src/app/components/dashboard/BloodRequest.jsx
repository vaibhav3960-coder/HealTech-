'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiDownload, FiAlertCircle, FiX } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const BloodRequestModal = ({ isOpen, onClose, availableBlood, onSubmit }) => {
  const [formData, setFormData] = useState({
    bloodType: '',
    unitsRequired: 1,
    requiredBy: '',
    purpose: '',
    urgency: 'normal',
    notes: ''
  });

  if (!isOpen) return null;

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency': return 'text-red-600 bg-red-50 border-red-100';
      case 'urgent': return 'text-yellow-600 bg-yellow-50 border-yellow-100';
      default: return 'text-blue-600 bg-blue-50 border-blue-100';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl w-full max-w-sm m-4 
                  shadow-xl shadow-black/5 relative z-[10000] max-h-[90vh] flex flex-col"
      >
        {/* Fixed Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              Request Blood
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FiX className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form 
            id="blood-request-form"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(formData);
            }} 
            className="space-y-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Type</label>
                <select
                  value={formData.bloodType}
                  onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
                  className="w-full rounded-xl bg-gray-50/50 border border-gray-200 p-3 text-gray-900 focus:ring-2 
                           focus:ring-blue-500/20 transition-all"
                  required
                >
                  <option value="">Select Type</option>
                  {availableBlood.map(blood => (
                    <option key={blood.bloodType} value={blood.bloodType}>
                      {blood.bloodType} ({blood.quantity} units)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Units Required</label>
                <input
                  type="number"
                  min="1"
                  value={formData.unitsRequired}
                  onChange={(e) => setFormData({...formData, unitsRequired: e.target.value})}
                  className="w-full rounded-xl bg-gray-50/50 border border-gray-200 p-3 text-gray-900 focus:ring-2 
                           focus:ring-blue-500/20 transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Required By</label>
              <input
                type="datetime-local"
                value={formData.requiredBy}
                onChange={(e) => setFormData({...formData, requiredBy: e.target.value})}
                className="w-full rounded-xl bg-gray-50/50 border border-gray-200 p-3 text-gray-900 focus:ring-2 
                         focus:ring-blue-500/20 transition-all"
                required
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Purpose</label>
              <textarea
                value={formData.purpose}
                onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                className="w-full rounded-xl bg-gray-50/50 border border-gray-200 p-3 text-gray-900 focus:ring-2 
                         focus:ring-blue-500/20 transition-all"
                rows="2"
                required
                placeholder="Brief description of why you need the blood"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level</label>
              <div className="grid grid-cols-3 gap-3">
                {['normal', 'urgent', 'emergency'].map((urgency) => (
                  <button
                    key={urgency}
                    type="button"
                    onClick={() => setFormData({...formData, urgency})}
                    className={`p-3 rounded-xl border text-sm font-medium capitalize transition-all
                      ${formData.urgency === urgency 
                        ? getUrgencyColor(urgency)
                        : 'text-gray-500 bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                  >
                    {urgency}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="w-full rounded-xl bg-gray-50/50 border border-gray-200 p-3 text-gray-900 focus:ring-2 
                         focus:ring-blue-500/20 transition-all"
                rows="2"
                placeholder="Any additional information (optional)"
              />
            </div>
          </form>
        </div>

        {/* Fixed Footer */}
        <div className="p-6 border-t border-gray-100">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-700 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="blood-request-form" // Add this
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-xl
                       hover:shadow-lg hover:shadow-blue-500/20 font-medium transition-all"
            >
              Submit Request
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const BloodRequest = () => {
  const [requests, setRequests] = useState([]);
  const [availableBlood, setAvailableBlood] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchRequests();
    fetchAvailableBlood();
  }, []);

  useEffect(() => {
    // Update header z-index when modal is opened/closed
    const header = document.querySelector('header');
    if (header) {
      header.style.zIndex = showModal ? '0' : '20';
    }
    return () => {
      if (header) {
        header.style.zIndex = '20';
      }
    };
  }, [showModal]);

  const fetchRequests = async () => {
    try {
      const response = await axios.get('/api/blood-requests');
      setRequests(response.data);
    } catch (error) {
      toast.error('Failed to fetch blood requests');
    }
  };

  const fetchAvailableBlood = async () => {
    try {
      const response = await axios.get('/api/blood-inventory/available');
      setAvailableBlood(response.data);
    } catch (error) {
      toast.error('Failed to fetch available blood');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      console.log('Submitting request:', formData); // Debug log
      await axios.post('/api/blood-requests', formData);
      toast.success('Blood request submitted successfully');
      setShowModal(false);
      fetchRequests();
    } catch (error) {
      console.error('Submit error:', error); // Debug log
      toast.error(error.response?.data?.error || 'Failed to submit blood request');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-700 bg-green-50';
      case 'rejected': return 'text-red-700 bg-red-50';
      case 'completed': return 'text-blue-700 bg-blue-50';
      default: return 'text-yellow-700 bg-yellow-50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Blood Requests</h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-600 
                   text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/20"
        >
          <FiPlus />
          <span>Request Blood</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <div className="animate-spin h-8 w-8 border-b-2 border-blue-500 rounded-full" />
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blood Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Units</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Required By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Urgency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {requests.map((request) => (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{request.bloodType}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{request.unitsRequired} units</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(request.requiredBy).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{request.urgency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <BloodRequestModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          availableBlood={availableBlood}
        />
      )}
    </div>
  );
};

export default BloodRequest;
