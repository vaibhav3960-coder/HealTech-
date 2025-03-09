'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Update the Modal Component to handle both Add and Edit
const AmbulanceModal = ({ isOpen, onClose, onSubmit, editData = null }) => {
  const [formData, setFormData] = useState({
    vehicleNumber: editData?.vehicleNumber || '',
    driverName: editData?.driverName || '',
    driverContact: editData?.driverContact || '',
    licenseNumber: editData?.licenseNumber || '',
    status: editData?.status || 'available',
    vehicleType: editData?.vehicleType || 'basic'
  });

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(formData);
    setFormData({
      vehicleNumber: '',
      driverName: '',
      driverContact: '',
      licenseNumber: '',
      status: 'available',
      vehicleType: 'basic'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-100">
            {editData ? 'Edit Ambulance' : 'Add New Ambulance'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-300">
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Vehicle Number *</label>
            <input
              type="text"
              name="vehicleNumber"
              required
              value={formData.vehicleNumber}
              onChange={handleInputChange}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 px-3 py-2"
              placeholder="Enter vehicle number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Driver Name *</label>
            <input
              type="text"
              name="driverName"
              required
              value={formData.driverName}
              onChange={handleInputChange}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 px-3 py-2"
              placeholder="Enter driver name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Driver Contact *</label>
            <input
              type="tel"
              name="driverContact"
              required
              value={formData.driverContact}
              onChange={handleInputChange}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 px-3 py-2"
              placeholder="Enter driver contact number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">License Number *</label>
            <input
              type="text"
              name="licenseNumber"
              required
              value={formData.licenseNumber}
              onChange={handleInputChange}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 px-3 py-2"
              placeholder="Enter license number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Vehicle Type</label>
            <select
              name="vehicleType"
              value={formData.vehicleType}
              onChange={handleInputChange}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 px-3 py-2"
            >
              <option value="basic">Basic</option>
              <option value="advanced">Advanced</option>
              <option value="icu">ICU</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100 px-3 py-2"
            >
              <option value="available">Available</option>
              <option value="on_duty">On Duty</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-lg 
                     hover:shadow-lg shadow-violet-500/20 transition-all border border-white/10"
            >
              {editData ? 'Update' : 'Add'} Ambulance
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// Main Component
const AmbulanceManagement = () => {
  const [ambulances, setAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAmbulance, setEditingAmbulance] = useState(null);

  const fetchAmbulances = useCallback(async () => {
    try {
      const response = await axios.get('/api/admin/ambulances');
      setAmbulances(response.data);
    } catch (error) {
      toast.error('Failed to fetch ambulances');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAmbulances();
  }, [fetchAmbulances]);

  const handleSubmit = async (formData) => {
    try {
      if (editingAmbulance) {
        // Update existing ambulance
        await axios.put(`/api/admin/ambulances/${editingAmbulance._id}`, formData);
        toast.success('Ambulance updated successfully');
      } else {
        // Add new ambulance
        await axios.post('/api/admin/ambulances', formData);
        toast.success('Ambulance added successfully');
      }
      setShowModal(false);
      setEditingAmbulance(null);
      fetchAmbulances();
    } catch (error) {
      toast.error(editingAmbulance ? 'Failed to update ambulance' : 'Failed to add ambulance');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this ambulance?')) {
      try {
        await axios.delete(`/api/admin/ambulances/${id}`);
        toast.success('Ambulance deleted successfully');
        fetchAmbulances();
      } catch (error) {
        toast.error('Failed to delete ambulance');
      }
    }
  };

  const handleEdit = (ambulance) => {
    setEditingAmbulance(ambulance);
    setShowModal(true);
  };

  // Update the table Actions column to include Edit button
  const renderActions = (ambulance) => (
    <div className="flex items-center space-x-3">
      <button
        onClick={() => handleEdit(ambulance)}
        className="text-blue-400 hover:text-blue-300"
      >
        <FiEdit2 className="h-5 w-5" />
      </button>
      <button
        onClick={() => handleDelete(ambulance._id)}
        className="text-red-400 hover:text-red-300"
      >
        <FiTrash2 className="h-5 w-5" />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Ambulance Management
        </h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 
                   text-white rounded-lg hover:shadow-lg shadow-violet-500/20 transition-all border border-white/10"
        >
          <FiPlus />
          <span>Add Ambulance</span>
        </button>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Vehicle Info</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Driver</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {ambulances.map((ambulance) => (
                  <tr key={ambulance._id} className="hover:bg-gray-700/50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-100">{ambulance.vehicleNumber}</div>
                      <div className="text-sm text-gray-400">License: {ambulance.licenseNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-100">{ambulance.driverName}</div>
                      <div className="text-sm text-gray-400">{ambulance.driverContact}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {ambulance.vehicleType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium 
                        ${ambulance.status === 'available' ? 'bg-green-100 text-green-800' : 
                          ambulance.status === 'on_duty' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'}`}>
                        {ambulance.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {renderActions(ambulance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <AmbulanceModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditingAmbulance(null);
          }}
          onSubmit={handleSubmit}
          editData={editingAmbulance}
        />
      )}
    </div>
  );
};

export default AmbulanceManagement;
