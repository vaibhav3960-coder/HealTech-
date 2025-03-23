'use client';
import React, { useState, useEffect } from 'react';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiX, FiEye } from 'react-icons/fi';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const StaffManagement = () => {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [showViewModal, setShowViewModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [staffStats, setStaffStats] = useState({
        total: 0,
        nurses: 0,
        wardboys: 0,
        employees: 0
    });
    const itemsPerPage = 20;

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        category: 'nurse',
        dateOfBirth: '',
        gender: '',
        address: '',
        joiningDate: new Date().toISOString().split('T')[0],
        salary: '',
        status: 'active'
    });

    useEffect(() => {
        fetchStaff();
        calculateStats();
    }, []);

    const calculateStats = () => {
        const stats = {
            total: staff.length,
            nurses: staff.filter(s => s.category === 'nurse').length,
            wardboys: staff.filter(s => s.category === 'wardboy').length,
            employees: staff.filter(s => s.category === 'employee').length
        };
        setStaffStats(stats);
    };

    const fetchStaff = async () => {
        try {
            const response = await axios.get('/api/admin/staff');
            setStaff(response.data);
            const stats = {
                total: response.data.length,
                nurses: response.data.filter(s => s.category === 'nurse').length,
                wardboys: response.data.filter(s => s.category === 'wardboy').length,
                employees: response.data.filter(s => s.category === 'employee').length
            };
            setStaffStats(stats);
        } catch (error) {
            toast.error('Failed to fetch staff');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/admin/staff', formData);
            toast.success('Staff member added successfully');
            fetchStaff();
            setShowModal(false);
            setFormData({
                fullName: '',
                email: '',
                phone: '',
                category: 'nurse',
                dateOfBirth: '',
                gender: '',
                address: '',
                joiningDate: new Date().toISOString().split('T')[0],
                salary: '',
                status: 'active'
            });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add staff member');
        }
    };

    const handleDeleteStaff = async (staffId) => {
        if (!window.confirm('Are you sure you want to delete this staff member?')) {
            return;
        }

        try {
            await axios.delete(`/api/admin/staff/${staffId}`);
            toast.success('Staff member deleted successfully');
            fetchStaff();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete staff member');
        }
    };

    const handleEditStaff = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`/api/admin/staff/${selectedStaff._id}`, formData);
            toast.success('Staff member updated successfully');
            fetchStaff();
            setShowEditModal(false);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update staff member');
        }
    };

    const handleViewStaff = async (staff) => {
        setSelectedStaff(staff);
        setShowViewModal(true);
    };

    const handleEditClick = (staff) => {
        setSelectedStaff(staff);
        setFormData({
            ...staff,
            dateOfBirth: new Date(staff.dateOfBirth).toISOString().split('T')[0],
            joiningDate: new Date(staff.joiningDate).toISOString().split('T')[0],
        });
        setShowEditModal(true);
    };

    const filteredStaff = staff.filter(member => {
        const matchesSearch = member.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            member.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || member.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredStaff.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredStaff.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const ViewStaffModal = ({ staff, onClose }) => (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl w-full max-w-md my-8"
            >
                <div className="flex justify-between items-center p-6 border-b border-white/10">
                    <h3 className="text-xl font-bold text-gray-100">Staff Details</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-300">
                        <FiX className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-400">Full Name</label>
                            <p className="text-gray-100">{staff.fullName}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Category</label>
                            <p className="text-gray-100 capitalize">{staff.category}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Email</label>
                            <p className="text-gray-100">{staff.email}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Phone</label>
                            <p className="text-gray-100">{staff.phone}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Date of Birth</label>
                            <p className="text-gray-100">
                                {new Date(staff.dateOfBirth).toLocaleDateString()}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Gender</label>
                            <p className="text-gray-100">{staff.gender}</p>
                        </div>
                        <div className="col-span-2">
                            <label className="text-sm text-gray-400">Address</label>
                            <p className="text-gray-100">{staff.address}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Joining Date</label>
                            <p className="text-gray-100">
                                {new Date(staff.joiningDate).toLocaleDateString()}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Salary</label>
                            <p className="text-gray-100">₹{staff.salary?.toLocaleString('en-IN')}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400">Status</label>
                            <p className="text-gray-100 capitalize">{staff.status}</p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-sm text-gray-400">Total Staff</h3>
                    <p className="text-2xl font-bold text-gray-100 mt-1">{staffStats.total}</p>
                </div>
                <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-sm text-gray-400">Nurses</h3>
                    <p className="text-2xl font-bold text-pink-400 mt-1">{staffStats.nurses}</p>
                </div>
                <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-sm text-gray-400">Ward Boys</h3>
                    <p className="text-2xl font-bold text-blue-400 mt-1">{staffStats.wardboys}</p>
                </div>
                <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                    <h3 className="text-sm text-gray-400">Other Employees</h3>
                    <p className="text-2xl font-bold text-green-400 mt-1">{staffStats.employees}</p>
                </div>
            </div>

            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    Staff Management
                </h2>
                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white px-4 py-2 rounded-xl
                                hover:shadow-lg shadow-violet-500/20 transition-all border border-white/10"
                    >
                        <FiPlus className="inline mr-2" />
                        Add Staff Member
                    </button>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-4 py-2 rounded-xl bg-gray-800/50 border border-white/10 text-gray-200"
                    >
                        <option value="all">All Categories</option>
                        <option value="nurse">Nurses</option>
                        <option value="wardboy">Ward Boys</option>
                        <option value="employee">Employees</option>
                    </select>
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search staff..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 w-full rounded-xl bg-gray-800/50 border border-white/10 text-gray-200"
                        />
                    </div>
                </div>
            </div>

            {/* Staff List */}
            <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-white/10">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Contact</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Salary</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {currentItems.map((member) => (
                                <tr key={member._id} className="hover:bg-white/5">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-200">{member.fullName}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium
                                            ${member.category === 'nurse' ? 'bg-pink-100 text-pink-700' :
                                            member.category === 'wardboy' ? 'bg-blue-100 text-blue-700' :
                                            'bg-green-100 text-green-700'}`}>
                                            {member.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-300">{member.email}</div>
                                        <div className="text-sm text-gray-400">{member.phone}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-300">₹{member.salary?.toLocaleString('en-IN')}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium
                                            ${member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {member.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => handleViewStaff(member)}
                                            className="text-cyan-400 hover:text-cyan-300 mr-3"
                                            title="View Details"
                                        >
                                            <FiEye className="h-5 w-5" />
                                        </button>
                                        <button 
                                            onClick={() => handleEditClick(member)}
                                            className="text-indigo-400 hover:text-indigo-300 mr-3"
                                            title="Edit"
                                        >
                                            <FiEdit2 className="h-5 w-5" />
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteStaff(member._id)}
                                            className="text-red-400 hover:text-red-300"
                                            title="Delete"
                                        >
                                            <FiTrash2 className="h-5 w-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center space-x-2 mt-4">
                    <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`px-3 py-1 rounded-lg ${
                            currentPage === 1
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
                        }`}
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
                                    : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
                            }`}
                        >
                            {index + 1}
                        </button>
                    ))}
                    <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`px-3 py-1 rounded-lg ${
                            currentPage === totalPages
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
                        }`}
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Add Staff Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl w-full max-w-md my-8"
                    >
                        <div className="flex justify-between items-center p-6 border-b border-white/10">
                            <h3 className="text-xl font-bold text-gray-100">Add New Staff Member</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-300">
                                <FiX className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="max-h-[calc(100vh-16rem)] overflow-y-auto p-6">
                            <form id="staffForm" onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                                    <select
                                        name="category"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option value="nurse" className="bg-gray-900">Nurse</option>
                                        <option value="wardboy" className="bg-gray-900">Ward Boy</option>
                                        <option value="employee" className="bg-gray-900">Employee</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Gender</label>
                                    <select
                                        name="gender"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    >
                                        <option value="" className="bg-gray-900">Select gender</option>
                                        <option value="Male" className="bg-gray-900">Male</option>
                                        <option value="Female" className="bg-gray-900">Female</option>
                                        <option value="Other" className="bg-gray-900">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                                    <textarea
                                        name="address"
                                        required
                                        rows="2"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Joining Date</label>
                                    <input
                                        type="date"
                                        name="joiningDate"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.joiningDate || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Salary</label>
                                    <input
                                        type="number"
                                        name="salary"
                                        required
                                        min="0"
                                        step="1000"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.salary}
                                        onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                                    <select
                                        name="status"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.status || 'active'}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option value="active" className="bg-gray-900">Active</option>
                                        <option value="inactive" className="bg-gray-900">Inactive</option>
                                    </select>
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-white/10">
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-400 hover:text-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    form="staffForm"
                                    className="px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-lg"
                                >
                                    Add Staff Member
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* View Modal */}
            {showViewModal && (
                <ViewStaffModal 
                    staff={selectedStaff} 
                    onClose={() => {
                        setShowViewModal(false);
                        setSelectedStaff(null);
                    }}
                />
            )}

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl w-full max-w-md my-8"
                    >
                        <div className="flex justify-between items-center p-6 border-b border-white/10">
                            <h3 className="text-xl font-bold text-gray-100">Edit Staff Member</h3>
                            <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-300">
                                <FiX className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="max-h-[calc(100vh-16rem)] overflow-y-auto p-6">
                            <form id="editStaffForm" onSubmit={handleEditStaff} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                                    <select
                                        name="category"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option value="nurse" className="bg-gray-900">Nurse</option>
                                        <option value="wardboy" className="bg-gray-900">Ward Boy</option>
                                        <option value="employee" className="bg-gray-900">Employee</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Gender</label>
                                    <select
                                        name="gender"
                                        required
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    >
                                        <option value="" className="bg-gray-900">Select gender</option>
                                        <option value="Male" className="bg-gray-900">Male</option>
                                        <option value="Female" className="bg-gray-900">Female</option>
                                        <option value="Other" className="bg-gray-900">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                                    <textarea
                                        name="address"
                                        required
                                        rows="2"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Joining Date</label>
                                    <input
                                        type="date"
                                        name="joiningDate"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.joiningDate || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Salary</label>
                                    <input
                                        type="number"
                                        name="salary"
                                        required
                                        min="0"
                                        step="1000"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.salary}
                                        onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                                    <select
                                        name="status"
                                        className="w-full rounded-lg bg-gray-900/50 border border-white/10 px-3 py-2 text-gray-100"
                                        value={formData.status || 'active'}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option value="active" className="bg-gray-900">Active</option>
                                        <option value="inactive" className="bg-gray-900">Inactive</option>
                                    </select>
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-white/10">
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="px-4 py-2 text-gray-400 hover:text-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    form="editStaffForm"
                                    className="px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-lg"
                                >
                                    Update Staff Member
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default StaffManagement;
