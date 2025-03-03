'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMapPin, FiClock, FiDollarSign, FiCalendar } from 'react-icons/fi';
import { jobCategories, jobOpenings } from '../constants/careersData';
import Navbar from '../components/Navbar';

export default function CareersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredJobs, setFilteredJobs] = useState(jobOpenings);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    const filtered = jobOpenings.filter(job => {
      const matchesSearch = 
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.department.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        selectedCategory === 'all' || job.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
    
    setFilteredJobs(filtered);
  }, [searchQuery, selectedCategory]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-blue-900 mb-4">
              Join Our Team
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Make a difference in healthcare. Explore exciting career opportunities with us.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-6 mb-12">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search positions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              {jobCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2
                            ${selectedCategory === category.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <span>{category.icon}</span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Job Listings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Job List */}
            <div className="space-y-6">
              {filteredJobs.map((job) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-xl p-6 cursor-pointer transition-all
                            ${selectedJob?.id === job.id 
                              ? 'ring-2 ring-blue-500 shadow-lg' 
                              : 'hover:shadow-md'}`}
                  onClick={() => setSelectedJob(job)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                      <p className="text-gray-600">{job.department}</p>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {job.type}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <FiMapPin className="w-4 h-4" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiClock className="w-4 h-4" />
                      <span>{job.experience}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiDollarSign className="w-4 h-4" />
                      <span>{job.salary}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Job Details */}
            <div className="lg:sticky lg:top-24 h-fit">
              {selectedJob ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-xl p-8"
                >
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedJob.title}</h2>
                    <div className="flex items-center gap-2 text-gray-500">
                      <FiCalendar className="w-4 h-4" />
                      <span>Posted on {formatDate(selectedJob.postedDate)}</span>
                    </div>
                  </div>

                  <div className="prose prose-blue max-w-none">
                    <p className="text-gray-600">{selectedJob.description}</p>

                    <h3 className="text-lg font-bold text-gray-900 mt-6 mb-4">Requirements</h3>
                    <ul className="space-y-2">
                      {selectedJob.requirements.map((req, index) => (
                        <li key={index} className="flex items-start text-gray-600">
                          <span className="mr-2 mt-2 w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
                          {req}
                        </li>
                      ))}
                    </ul>

                    <h3 className="text-lg font-bold text-gray-900 mt-6 mb-4">Benefits</h3>
                    <ul className="space-y-2">
                      {selectedJob.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-start text-gray-600">
                          <span className="mr-2 mt-2 w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    className="mt-8 w-full bg-blue-600 text-white px-8 py-3 rounded-lg font-medium 
                             hover:bg-blue-700 transition-colors"
                  >
                    Apply Now
                  </button>
                </motion.div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
                  Select a position to view details
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
