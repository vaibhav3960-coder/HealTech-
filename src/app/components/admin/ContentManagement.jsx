'use client';
import React, { useState, useEffect } from 'react';
import { FiSave, FiRefreshCcw } from 'react-icons/fi';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const ContentManagement = () => {
  const router = useRouter();
  const initialContent = {
    achievements: [],
    location: {
      address: '',
      phone: '',
      email: ''
    },
    hours: {
      weekdays: '',
      saturday: '',
      sunday: ''
    }
  };

  const [content, setContent] = useState(initialContent);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/admin/content', {
        withCredentials: true
      });
      
      setContent({
        ...initialContent,
        ...response.data
      });
    } catch (error) {
      console.error('Fetch error:', error);
      if (error.response?.status === 401) {
        router.push('/admin/signin');
        return;
      }
      setMessage(error.response?.data?.error || 'Failed to load content');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const response = await axios.post('/api/admin/content', content, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      setMessage('Content updated successfully');
    } catch (error) {
      console.error('Save error:', error);
      if (error.response?.status === 401) {
        router.push('/admin/signin');
        return;
      }
      setMessage(error.response?.data?.error || 'Failed to update content');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Content Management
        </h2>
        <div className="flex space-x-4">
          <button
            onClick={fetchContent}
            className="flex items-center px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
          >
            <FiRefreshCcw className="mr-2" /> Refresh
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center px-4 py-2 bg-violet-600 rounded-lg hover:bg-violet-500 transition-colors"
          >
            <FiSave className="mr-2" /> Save Changes
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.includes('success') ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
          {message}
        </div>
      )}

      <div className="grid gap-6">
        {/* Achievements Section */}
        <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-100 mb-4">Achievements</h3>
          <div className="space-y-4">
            {Array.isArray(content.achievements) && content.achievements.map((achievement, index) => (
              <div key={index} className="flex items-center gap-4 bg-gray-700/50 p-4 rounded-lg">
                <input
                  type="checkbox"
                  checked={achievement.isActive}
                  onChange={(e) => {
                    const newAchievements = [...content.achievements];
                    newAchievements[index] = {
                      ...achievement,
                      isActive: e.target.checked
                    };
                    setContent({ ...content, achievements: newAchievements });
                  }}
                  className="w-4 h-4 rounded text-violet-600"
                />
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Number</label>
                    <input
                      type="text"
                      value={achievement.number}
                      onChange={(e) => {
                        const newAchievements = [...content.achievements];
                        newAchievements[index] = {
                          ...achievement,
                          number: e.target.value
                        };
                        setContent({ ...content, achievements: newAchievements });
                      }}
                      className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Label</label>
                    <input
                      type="text"
                      value={achievement.label}
                      onChange={(e) => {
                        const newAchievements = [...content.achievements];
                        newAchievements[index] = {
                          ...achievement,
                          label: e.target.value
                        };
                        setContent({ ...content, achievements: newAchievements });
                      }}
                      className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
                    />
                  </div>
                </div>
              </div>
            ))}
            
            {/* Add Achievement Button */}
            <button
              onClick={() => {
                const newAchievements = [...content.achievements];
                newAchievements.push({
                  number: "",
                  label: "",
                  isActive: true
                });
                setContent({ ...content, achievements: newAchievements });
              }}
              className="w-full py-2 bg-violet-600/20 text-violet-400 rounded-lg 
                       hover:bg-violet-600/30 transition-colors"
            >
              + Add Achievement
            </button>
          </div>
        </div>

        {/* Hospital Location & Hours */}
        <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-100 mb-4">Hospital Location</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Address</label>
              <textarea
                value={content.location?.address || ''}
                onChange={(e) => setContent({
                  ...content,
                  location: { ...content.location, address: e.target.value }
                })}
                className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Phone</label>
              <input
                type="text"
                value={content.location?.phone || ''}
                onChange={(e) => setContent({
                  ...content,
                  location: { ...content.location, phone: e.target.value }
                })}
                className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Email</label>
              <input
                type="email"
                value={content.location?.email || ''}
                onChange={(e) => setContent({
                  ...content,
                  location: { ...content.location, email: e.target.value }
                })}
                className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-100 mb-4">Operating Hours</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Monday - Friday</label>
              <input
                type="text"
                value={content.hours?.weekdays || ''}
                onChange={(e) => setContent({
                  ...content,
                  hours: { ...content.hours, weekdays: e.target.value }
                })}
                placeholder="e.g. 8:00 AM - 8:00 PM"
                className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Saturday</label>
              <input
                type="text"
                value={content.hours?.saturday || ''}
                onChange={(e) => setContent({
                  ...content,
                  hours: { ...content.hours, saturday: e.target.value }
                })}
                placeholder="e.g. 9:00 AM - 6:00 PM"
                className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Sunday</label>
              <input
                type="text"
                value={content.hours?.sunday || ''}
                onChange={(e) => setContent({
                  ...content,
                  hours: { ...content.hours, sunday: e.target.value }
                })}
                placeholder="e.g. 10:00 AM - 4:00 PM"
                className="w-full bg-gray-700/50 border border-white/10 rounded-lg px-4 py-2 text-gray-100"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentManagement;
