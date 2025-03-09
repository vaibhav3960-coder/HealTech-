'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const BloodInventoryModal = ({ isOpen, onClose, onSubmit, editData = null }) => {
  const [formData, setFormData] = useState({
    bloodType: editData?.bloodType || 'A+',
    quantity: editData?.quantity || 0,
    expiryDate: editData?.expiryDate?.split('T')[0] || '',
    location: editData?.location || '',
    donorInfo: {
      name: editData?.donorInfo?.name || '',
      age: editData?.donorInfo?.age || '',
      contact: editData?.donorInfo?.contact || ''
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 w-full max-w-md"
      >
        <h3 className="text-xl font-bold text-gray-100 mb-4">
          {editData ? 'Update Blood Inventory' : 'Add Blood Unit'}
        </h3>

        <form onSubmit={(e) => {
          e.preventDefault();
          onSubmit(formData);
        }} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Blood Type</label>
            <select
              value={formData.bloodType}
              onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
              className="mt-1 w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
              required
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Quantity (units)</label>
            <input
              type="number"
              min="0"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              className="mt-1 w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Expiry Date</label>
            <input
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
              className="mt-1 w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              className="mt-1 w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
              required
            />
          </div>

          <div className="border-t border-white/10 pt-4">
            <h4 className="text-sm font-medium text-gray-300 mb-3">Donor Information</h4>
            <div className="space-y-3">
              <div>
                <input
                  type="text"
                  placeholder="Donor Name"
                  value={formData.donorInfo.name}
                  onChange={(e) => setFormData({
                    ...formData,
                    donorInfo: { ...formData.donorInfo, name: e.target.value }
                  })}
                  className="w-full rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Age"
                  value={formData.donorInfo.age}
                  onChange={(e) => setFormData({
                    ...formData,
                    donorInfo: { ...formData.donorInfo, age: e.target.value }
                  })}
                  className="rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
                />
                <input
                  type="text"
                  placeholder="Contact"
                  value={formData.donorInfo.contact}
                  onChange={(e) => setFormData({
                    ...formData,
                    donorInfo: { ...formData.donorInfo, contact: e.target.value }
                  })}
                  className="rounded-lg bg-gray-900/50 border-white/10 text-gray-100"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-lg"
            >
              {editData ? 'Update' : 'Add'} Blood Unit
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const BloodInventoryManagement = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await axios.get('/api/admin/blood-inventory');
      setInventory(response.data);
    } catch (error) {
      toast.error('Failed to fetch blood inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editingItem) {
        await axios.put(`/api/admin/blood-inventory/${editingItem._id}`, formData);
        toast.success('Blood inventory updated successfully');
      } else {
        await axios.post('/api/admin/blood-inventory', formData);
        toast.success('Blood unit added successfully');
      }
      setShowModal(false);
      setEditingItem(null);
      fetchInventory();
    } catch (error) {
      toast.error(editingItem ? 'Failed to update inventory' : 'Failed to add blood unit');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical':
        return 'text-red-400 bg-red-400/10';
      case 'low':
        return 'text-yellow-400 bg-yellow-400/10';
      default:
        return 'text-green-400 bg-green-400/10';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Blood Bank Inventory
        </h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 
                   text-white rounded-lg hover:shadow-lg shadow-violet-500/20"
        >
          <FiPlus />
          <span>Add Blood Unit</span>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Blood Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Expiry Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {inventory.map((item) => (
                  <tr key={item._id} className="hover:bg-white/5">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">{item.bloodType}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">{item.quantity} units</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">{item.location}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-100">
                      {new Date(item.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setShowModal(true);
                        }}
                        className="text-cyan-400 hover:text-cyan-300 mr-3"
                      >
                        <FiEdit2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <BloodInventoryModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditingItem(null);
          }}
          onSubmit={handleSubmit}
          editData={editingItem}
        />
      )}
    </div>
  );
};

export default BloodInventoryManagement;
