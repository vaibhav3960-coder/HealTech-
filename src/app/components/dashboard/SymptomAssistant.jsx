'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  FiActivity,
  FiAlertTriangle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCpu,
  FiInfo,
  FiSend,
  FiShield,
  FiUser
} from 'react-icons/fi';

const EXAMPLE_PROMPTS = [
  'I have fever, cough and sore throat for 3 days.',
  'Persistent headache and dizziness since yesterday.',
  'Knee pain and swelling after a fall 2 days ago.',
  'Stomach cramps and nausea since this morning.'
];

const URGENCY_STYLES = {
  urgent: {
    badge: 'bg-red-50 text-red-700 border-red-200',
    cardBorder: 'border-red-200 bg-red-50/40',
    label: 'Urgent Care Recommended',
    icon: FiAlertTriangle
  },
  soon: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    cardBorder: 'border-amber-200 bg-amber-50/30',
    label: 'Prompt Consultation',
    icon: FiClock
  },
  routine: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    cardBorder: 'border-blue-100 bg-blue-50/30',
    label: 'Physician Consultation',
    icon: FiCheckCircle
  }
};

const SymptomAssistant = ({ onBookAppointment }) => {
  const [symptomsInput, setSymptomsInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [lastQuery, setLastQuery] = useState('');
  const [history, setHistory] = useState([]);

  const handleAnalyze = async (customPrompt) => {
    const queryText = (typeof customPrompt === 'string' ? customPrompt : symptomsInput).trim();
    if (!queryText) {
      toast.error('Please enter your symptoms first.');
      return;
    }

    try {
      setIsAnalyzing(true);
      const response = await axios.post('/api/symptom-assistant', {
        message: queryText
      });

      setResult(response.data);
      setLastQuery(queryText);
      setHistory((prev) => [
        {
          id: Date.now(),
          query: queryText,
          department: response.data.recommendedDepartment,
          urgency: response.data.urgency,
          data: response.data
        },
        ...prev.slice(0, 4)
      ]);
    } catch (error) {
      console.error('Symptom analysis error:', error);
      toast.error(error.response?.data?.error || 'Failed to analyze symptoms.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAnalyze();
  };

  const handleBookClick = (doctorId = '') => {
    if (!result || !onBookAppointment) return;
    onBookAppointment({
      specialty: result.recommendedDepartment,
      secondarySpecialties: result.secondaryDepartments || [],
      reason: result.suggestedBooking?.reason || lastQuery,
      symptoms: result.detectedSymptoms || [],
      type: result.suggestedBooking?.type || 'consultation',
      doctorId
    });
  };

  const urgencyInfo = URGENCY_STYLES[result?.urgency] || URGENCY_STYLES.routine;
  const UrgencyIcon = urgencyInfo.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold mb-2">
            <FiCpu className="h-3.5 w-3.5" />
            <span>AI-Powered Triage Guidance</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Symptom Assistant</h2>
          <p className="text-gray-600 text-sm mt-1">
            Describe how you feel in your own words to get general guidance and the right department to consult.
          </p>
        </div>
      </div>

      {/* Input Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/70 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 shadow-sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="symptom-input" className="block text-sm font-medium text-gray-700 mb-2">
              Describe your symptoms
            </label>
            <textarea
              id="symptom-input"
              rows={3}
              value={symptomsInput}
              onChange={(e) => setSymptomsInput(e.target.value)}
              placeholder='Example: "I have fever, cough and sore throat for 3 days."'
              className="w-full rounded-xl bg-gray-50/70 border border-gray-200 p-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all resize-none"
            />
          </div>

          {/* Quick Example Prompts */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500 mr-1">Try an example:</span>
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => {
                  setSymptomsInput(example);
                  handleAnalyze(example);
                }}
                className="text-xs px-3 py-1.5 rounded-full bg-gray-100 hover:bg-blue-50 text-gray-700 hover:text-blue-700 transition-colors border border-transparent hover:border-blue-200"
              >
                {example}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <FiShield className="h-4 w-4 text-blue-500 flex-shrink-0" />
              <span>Informational triage only — not a clinical diagnosis.</span>
            </p>
            <button
              type="submit"
              disabled={isAnalyzing || !symptomsInput.trim()}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                isAnalyzing || !symptomsInput.trim()
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:shadow-lg hover:shadow-blue-500/20'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  <span>Analyzing Symptoms...</span>
                </>
              ) : (
                <>
                  <FiSend className="h-4 w-4" />
                  <span>Check Symptoms</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>

      {/* Assessment Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={lastQuery}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            {/* Primary Guidance + Recommended Department */}
            <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 flex items-center justify-center text-white">
                    <FiActivity className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900">Assistant Assessment</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          result.aiMode === 'live-ai'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {result.aiMode === 'live-ai'
                          ? `Live AI (${result.source})`
                          : 'Clinical Rules Engine'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">Based on: &ldquo;{lastQuery}&rdquo;</p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${urgencyInfo.badge}`}
                >
                  <UrgencyIcon className="h-3.5 w-3.5" />
                  {urgencyInfo.label}
                </span>
              </div>

              {/* Summary Box */}
              <div className={`p-4 rounded-xl border ${urgencyInfo.cardBorder}`}>
                <p className="text-gray-800 leading-relaxed text-sm sm:text-base">
                  {result.summary}
                </p>
              </div>

              {/* Detected Symptoms & Duration */}
              {(result.detectedSymptoms?.length > 0 || result.duration) && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 mr-1">
                    Identified:
                  </span>
                  {result.detectedSymptoms?.map((symptom) => (
                    <span
                      key={symptom}
                      className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium"
                    >
                      {symptom}
                    </span>
                  ))}
                  {result.duration && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-medium">
                      <FiClock className="h-3 w-3" />
                      Duration: {result.duration}
                    </span>
                  )}
                </div>
              )}

              {/* Recommended Department & Book Appointment CTA */}
              <div className="rounded-xl bg-gradient-to-r from-blue-50 via-indigo-50/70 to-violet-50 border border-blue-100 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                    Recommended Department / Specialty
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl font-bold text-gray-900">
                      {result.recommendedDepartment}
                    </span>
                    {result.secondaryDepartments?.length > 0 && (
                      <span className="text-xs text-gray-600">
                        (Also relevant: {result.secondaryDepartments.join(', ')})
                      </span>
                    )}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => handleBookClick('')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-medium shadow-md shadow-blue-500/20 hover:shadow-lg transition-all whitespace-nowrap"
                >
                  <FiCalendar className="h-5 w-5" />
                  <span>Book Appointment</span>
                </motion.button>
              </div>

              {/* Matching Doctors if available in database */}
              {result.matchingDoctors?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-800">
                    Available Specialists in Recommended Departments
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.matchingDoctors.slice(0, 4).map((doc) => (
                      <div
                        key={doc._id}
                        className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                            <FiUser className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                            <p className="text-xs text-gray-500">
                              {doc.specialization} • ₹{doc.consultationFee}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBookClick(doc._id)}
                          className="ml-3 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors flex-shrink-0"
                        >
                          Book
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Self-Care Tips & Disclaimer */}
              {result.selfCareTips?.length > 0 && (
                <div className="pt-2 border-t border-gray-100">
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">
                    General Supportive Steps
                  </h4>
                  <ul className="space-y-1.5 text-sm text-gray-600">
                    {result.selfCareTips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-start gap-2 p-3 rounded-xl bg-gray-50 text-xs text-gray-500">
                <FiInfo className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <span>{result.disclaimer}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Session History */}
      {history.length > 1 && (
        <div className="bg-white/70 backdrop-blur-xl border border-gray-100 rounded-2xl p-5">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Recent Symptom Checks</h4>
          <div className="space-y-2">
            {history.slice(1).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSymptomsInput(item.query);
                  setLastQuery(item.query);
                  setResult(item.data);
                }}
                className="w-full text-left flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 border border-gray-100 transition-colors"
              >
                <span className="text-sm text-gray-700 truncate pr-4">{item.query}</span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 whitespace-nowrap">
                  {item.department}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SymptomAssistant;
