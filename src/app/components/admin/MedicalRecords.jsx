'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiSearch, FiFile, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const MedicalRecords = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const [formData, setFormData] = useState({
    type: '',
    diagnosis: '',
    treatment: '',
    doctorNotes: '',
    date: new Date().toISOString().split('T')[0],
    medications: [{ name: '', dosage: '', duration: '' }]
  });

  useEffect(() => {
    fetchPatients();
    fetchRecords();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get('/api/admin/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Failed to fetch patients:', error);
      toast.error('Failed to fetch patients');
    }
  };

  const fetchRecords = async () => {
    try {
      const response = await axios.get('/api/admin/medical-records');
      setRecords(response.data);
    } catch (error) {
      toast.error('Failed to fetch records');
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormData({
      type: record.type,
      diagnosis: record.diagnosis,
      treatment: record.treatment,
      doctorNotes: record.doctorNotes,
      date: new Date(record.date).toISOString().split('T')[0],
      medications: record.medications || [{ name: '', dosage: '', duration: '' }]
    });
    setSelectedPatient(record.patientId._id);
    setShowAddForm(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put(`/api/admin/medical-records/${editingRecord._id}`, {
        ...formData,
        patientId: selectedPatient
      });
      toast.success('Medical record updated successfully');
      setShowAddForm(false);
      resetForm();
      fetchRecords();
    } catch (error) {
      toast.error('Failed to update medical record');
    } finally {
      setLoading(false);
      setEditingRecord(null);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/admin/medical-records/${recordToDelete._id}`);
      toast.success('Medical record deleted successfully');
      setRecords(records.filter(record => record._id !== recordToDelete._id));
    } catch (error) {
      toast.error('Failed to delete medical record');
    } finally {
      setShowDeleteModal(false);
      setRecordToDelete(null);
    }
  };

  const resetForm = () => {
    setFormData({
      type: '',
      diagnosis: '',
      treatment: '',
      doctorNotes: '',
      date: new Date().toISOString().split('T')[0],
      medications: [{ name: '', dosage: '', duration: '' }]
    });
    setSelectedPatient('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingRecord) {
        await handleUpdate(e);
      } else {
        await axios.post('/api/admin/medical-records', {
          ...formData,
          patientId: selectedPatient
        });
        toast.success('Medical record added successfully');
        setShowAddForm(false);
        resetForm();
        fetchRecords();
      }
    } catch (error) {
      toast.error(editingRecord ? 'Failed to update record' : 'Failed to add record');
    } finally {
      setLoading(false);
    }
  };

  // Add new form field for managing medications
  const addMedication = () => {
    setFormData(prev => ({
      ...prev,
      medications: [...prev.medications, { name: '', dosage: '', duration: '' }]
    }));
  };

  const removeMedication = (index) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index)
    }));
  };

  const updateMedication = (index, field, value) => {
    const updatedMedications = [...formData.medications];
    updatedMedications[index][field] = value;
    setFormData(prev => ({ ...prev, medications: updatedMedications }));
  };

  return (
    <div className="p-6">
      {/* Header with search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div className="flex items-center space-x-4 flex-1">
          <h1 className="text-2xl font-bold">Medical Records Management</h1>
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <FiSearch className="absolute right-3 top-3 text-gray-400" />
          </div>
        </div>
        <button
          onClick={() => {
            setEditingRecord(null);
            resetForm();
            setShowAddForm(true);
          }}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <FiPlus /> Add New Record
        </button>
      </div>

      {/* Records List */}
      <div className="bg-white rounded-xl shadow-sm divide-y">
        {records
          .filter(record => 
            record.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
            record.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map((record) => (
            <div key={record._id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                    <FiFile className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{record.type}</h4>
                    <p className="text-sm text-gray-500">
                      Patient: {record.patientId?.fullName}
                    </p>
                    <p className="text-sm text-gray-500">
                      Date: {new Date(record.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(record)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <FiEdit2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      setRecordToDelete(record);
                      setShowDeleteModal(true);
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <FiTrash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">
                {editingRecord ? 'Edit Medical Record' : 'Add New Medical Record'}
              </h3>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingRecord(null);
                  resetForm();
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Patient *</label>
                  {editingRecord ? (
                    <input
                      type="text"
                      value={editingRecord.patientId.fullName}
                      disabled
                      className="w-full p-2 border rounded-lg bg-gray-50"
                    />
                  ) : (
                    <select
                      required
                      value={selectedPatient}
                      onChange={(e) => setSelectedPatient(e.target.value)}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                    >
                      <option value="">Select Patient</option>
                      {patients.map(patient => (
                        <option key={patient._id} value={patient._id}>
                          {patient.fullName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Record Type *</label>
                  <input
                    type="text"
                    required
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                    placeholder="e.g., General Checkup, Lab Test"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Diagnosis *</label>
                <textarea
                  required
                  value={formData.diagnosis}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnosis: e.target.value }))}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                  rows="3"
                  placeholder="Enter diagnosis details"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Treatment *</label>
                <textarea
                  required
                  value={formData.treatment}
                  onChange={(e) => setFormData(prev => ({ ...prev, treatment: e.target.value }))}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                  rows="3"
                  placeholder="Enter treatment details"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">Medications</label>
                  <button
                    type="button"
                    onClick={addMedication}
                    className="text-purple-600 hover:text-purple-700 text-sm"
                  >
                    + Add Medication
                  </button>
                </div>
                {formData.medications.map((med, index) => (
                  <div key={index} className="flex items-center gap-4 mb-4">
                    <div className="grid grid-cols-3 gap-4 flex-1">
                      <input
                        placeholder="Medicine Name"
                        value={med.name}
                        onChange={(e) => updateMedication(index, 'name', e.target.value)}
                        className="p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                      />
                      <input
                        placeholder="Dosage"
                        value={med.dosage}
                        onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                        className="p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                      />
                      <input
                        placeholder="Duration"
                        value={med.duration}
                        onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                        className="p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMedication(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FiTrash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Doctor's Notes</label>
                <textarea
                  value={formData.doctorNotes}
                  onChange={(e) => setFormData(prev => ({ ...prev, doctorNotes: e.target.value }))}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
                  rows="3"
                  placeholder="Additional notes"
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingRecord(null);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-purple-400"
                >
                  {loading ? 'Saving...' : editingRecord ? 'Update Record' : 'Add Record'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-xl font-bold mb-4">Delete Medical Record</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this medical record? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-gray-600 border rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                Delete Record
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
