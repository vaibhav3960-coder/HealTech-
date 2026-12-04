'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  FiUpload,
  FiFileText,
  FiCpu,
  FiEye,
  FiTrash2,
  FiX,
  FiAlertCircle,
  FiCheckCircle,
  FiPlus,
  FiTrendingUp,
  FiInfo,
  FiDownload
} from 'react-icons/fi';
import { PARAMETER_CATALOG } from '@/app/lib/reportAnalyzer';

const STATUS_BADGE = {
  Low: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-red-50 text-red-700 border-red-200',
  Normal: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

const STATUS_TEXT = {
  Low: 'Below range',
  High: 'Above range',
  Normal: 'Within range'
};

const MedicalReports = ({ onReportsUpdated, onOpenComparison }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [previewReport, setPreviewReport] = useState(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showParamEditor, setShowParamEditor] = useState(false);
  const [editableParams, setEditableParams] = useState([]);

  const [uploadForm, setUploadForm] = useState({
    title: '',
    reportType: 'Blood Test',
    reportDate: new Date().toISOString().split('T')[0],
    manualText: '',
    analyzeNow: true,
    file: null
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/patient/reports', { withCredentials: true });
      setReports(response.data || []);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      toast.error('Failed to load uploaded medical reports');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadForm((prev) => ({
      ...prev,
      file,
      title: prev.title || file.name.replace(/\.[^.]+$/, '')
    }));
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      toast.error('Please choose a PDF, JPG, or PNG file');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', uploadForm.file);
      formData.append('title', uploadForm.title || uploadForm.file.name);
      formData.append('reportType', uploadForm.reportType);
      formData.append('reportDate', uploadForm.reportDate);
      formData.append('manualText', uploadForm.manualText);
      formData.append('analyzeNow', String(uploadForm.analyzeNow));

      const response = await axios.post('/api/patient/reports', formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success(
        uploadForm.analyzeNow
          ? 'Report uploaded and analyzed with AI'
          : 'Medical report uploaded and stored'
      );

      setUploadForm({
        title: '',
        reportType: 'Blood Test',
        reportDate: new Date().toISOString().split('T')[0],
        manualText: '',
        analyzeNow: true,
        file: null
      });
      setShowUploadForm(false);
      await fetchReports();
      setSelectedReport(response.data);
      onReportsUpdated?.();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to upload report');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (report, customParams = null) => {
    try {
      setAnalyzingId(report._id);
      const response = await axios.post(
        `/api/patient/reports/${report._id}/analyze`,
        customParams ? { parameters: customParams } : {},
        { withCredentials: true }
      );

      setReports((prev) =>
        prev.map((r) => (r._id === report._id ? response.data : r))
      );
      setSelectedReport(response.data);
      setShowParamEditor(false);
      toast.success('AI report analysis complete');
      onReportsUpdated?.();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to analyze report');
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Delete this medical report?')) return;
    try {
      await axios.delete(`/api/patient/reports/${reportId}`, { withCredentials: true });
      setReports((prev) => prev.filter((r) => r._id !== reportId));
      if (selectedReport?._id === reportId) setSelectedReport(null);
      toast.success('Report deleted');
      onReportsUpdated?.();
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  const handleSeedSamples = async () => {
    try {
      setUploading(true);
      await axios.post(
        '/api/patient/reports',
        { action: 'seed-samples' },
        { withCredentials: true }
      );
      toast.success('Added 3 sample monthly blood test reports (Sep–Nov)');
      await fetchReports();
      onReportsUpdated?.();
    } catch (error) {
      toast.error('Failed to add sample reports');
    } finally {
      setUploading(false);
    }
  };

  const openParamEditor = (report) => {
    const existing = report.extractedParameters?.length
      ? report.extractedParameters.map((p) => ({
          name: p.name,
          value: p.value,
          unit: p.unit,
          referenceRange: p.referenceRange
        }))
      : [
          { name: 'Hemoglobin', value: '', unit: 'g/dL', referenceRange: '12–16 g/dL' },
          { name: 'Blood Glucose', value: '', unit: 'mg/dL', referenceRange: '70–99 mg/dL (fasting)' },
          { name: 'Vitamin D', value: '', unit: 'ng/mL', referenceRange: '30–100 ng/mL' }
        ];
    setEditableParams(existing);
    setShowParamEditor(true);
  };

  const formatReportDate = (date) =>
    new Date(date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Medical Reports & AI Analysis</h2>
          <p className="text-sm text-gray-600 mt-1">
            Upload PDF, JPG, or PNG lab reports, inspect parameters against reference ranges, and get AI-powered insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {reports.length >= 2 && onOpenComparison && (
            <button
              type="button"
              onClick={onOpenComparison}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium text-sm transition-colors"
            >
              <FiTrendingUp className="h-4 w-4" />
              <span>Compare Trends</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-medium text-sm shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
          >
            <FiUpload className="h-4 w-4" />
            <span>{showUploadForm ? 'Close Upload' : 'Upload Report'}</span>
          </button>
        </div>
      </div>

      {/* Upload Form */}
      <AnimatePresence>
        {showUploadForm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4">Upload Medical Report</h3>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Title</label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., Blood Test Report"
                    className="w-full rounded-xl bg-gray-50 border border-gray-200 p-3 text-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Category</label>
                  <select
                    value={uploadForm.reportType}
                    onChange={(e) => setUploadForm((p) => ({ ...p, reportType: e.target.value }))}
                    className="w-full rounded-xl bg-gray-50 border border-gray-200 p-3 text-gray-900"
                  >
                    <option value="Blood Test">Blood Test</option>
                    <option value="Lipid Profile">Lipid Profile</option>
                    <option value="Thyroid Panel">Thyroid Panel</option>
                    <option value="Metabolic Panel">Metabolic Panel</option>
                    <option value="Vitamin & Nutrition">Vitamin & Nutrition</option>
                    <option value="Imaging">Imaging</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Date</label>
                  <input
                    type="date"
                    value={uploadForm.reportDate}
                    onChange={(e) => setUploadForm((p) => ({ ...p, reportDate: e.target.value }))}
                    className="w-full rounded-xl bg-gray-50 border border-gray-200 p-3 text-gray-900"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Report File (PDF, JPG, PNG — max 10 MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleFileChange}
                  className="w-full rounded-xl bg-gray-50 border border-dashed border-gray-300 p-4 text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Optional Lab Values / Notes (for image scans or extra parameters)
                </label>
                <textarea
                  rows={2}
                  value={uploadForm.manualText}
                  onChange={(e) => setUploadForm((p) => ({ ...p, manualText: e.target.value }))}
                  placeholder="Optional: e.g., Hemoglobin: 11.5 g/dL, Blood Glucose: 98 mg/dL, Vitamin D: 28 ng/mL"
                  className="w-full rounded-xl bg-gray-50 border border-gray-200 p-3 text-sm text-gray-900"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadForm.analyzeNow}
                    onChange={(e) => setUploadForm((p) => ({ ...p, analyzeNow: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Analyze immediately with AI after upload</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowUploadForm(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-medium disabled:opacity-50"
                  >
                    {uploading ? 'Uploading...' : 'Save Report'}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reports List + Analysis Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stored Reports Column */}
        <div className={`${selectedReport ? 'lg:col-span-5' : 'lg:col-span-12'} bg-white/70 backdrop-blur-xl border border-gray-100 rounded-2xl p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">
              Uploaded Reports ({reports.length})
            </h3>
            {reports.length === 0 && !loading && (
              <button
                type="button"
                onClick={handleSeedSamples}
                disabled={uploading}
                className="text-xs px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100 font-medium"
              >
                Load 3 Sample Reports (Sep–Nov)
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-10 flex justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent" />
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <FiFileText className="h-10 w-10 text-gray-300 mx-auto" />
              <p className="text-gray-600 font-medium">No medical reports uploaded yet</p>
              <p className="text-xs text-gray-500">
                Upload a PDF, JPG, or PNG report above, or load sample multi-month reports to try AI analysis and trend comparison.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => {
                const isSelected = selectedReport?._id === report._id;
                const isBusy = analyzingId === report._id;
                return (
                  <div
                    key={report._id}
                    className={`p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-blue-300 bg-blue-50/40'
                        : 'border-gray-100 bg-white/60 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-11 w-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                          <FiFileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-gray-900 truncate">{report.title}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {formatReportDate(report.reportDate)} · {report.fileType}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          report.status === 'Analyzed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setPreviewReport(report)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                      >
                        <FiEye className="h-3.5 w-3.5" />
                        <span>View File</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          report.status === 'Analyzed' && report.analysis
                            ? setSelectedReport(report)
                            : handleAnalyze(report)
                        }
                        disabled={isBusy}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:shadow transition-all disabled:opacity-50"
                      >
                        <FiCpu className="h-3.5 w-3.5" />
                        <span>
                          {isBusy
                            ? 'Analyzing...'
                            : report.status === 'Analyzed'
                            ? 'View AI Analysis'
                            : 'Analyze with AI'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(report._id)}
                        className="ml-auto p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete report"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* AI Medical Report Analysis Column */}
        {selectedReport && (
          <div className="lg:col-span-7 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold mb-1.5">
                  <FiCpu className="h-3.5 w-3.5" />
                  <span>AI Medical Report Analysis</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900">{selectedReport.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {formatReportDate(selectedReport.reportDate)} · {selectedReport.fileType}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openParamEditor(selectedReport)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  Edit / Add Parameters
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-600"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-xs text-amber-800">
              <FiInfo className="h-4 w-4 flex-shrink-0" />
              <span>
                {selectedReport.analysis?.disclaimer ||
                  'Illustrative informational analysis only — not a real medical assessment.'}
              </span>
            </div>

            {/* Parameter Editor (for scanned images or adjusting values) */}
            {showParamEditor && (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-800">Lab Parameters</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setEditableParams((prev) => [
                        ...prev,
                        { name: 'Total Cholesterol', value: '', unit: 'mg/dL', referenceRange: '< 200 mg/dL' }
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    <FiPlus className="h-3.5 w-3.5" /> Add Parameter
                  </button>
                </div>

                {editableParams.map((param, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <select
                      value={param.name}
                      onChange={(e) => {
                        const chosen = PARAMETER_CATALOG.find((c) => c.name === e.target.value);
                        setEditableParams((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  name: e.target.value,
                                  unit: chosen?.unit || item.unit,
                                  referenceRange: chosen?.referenceLabel || item.referenceRange
                                }
                              : item
                          )
                        );
                      }}
                      className="col-span-5 rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-900"
                    >
                      {PARAMETER_CATALOG.map((c) => (
                        <option key={c.key} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="any"
                      placeholder="Value"
                      value={param.value}
                      onChange={(e) =>
                        setEditableParams((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                        )
                      }
                      className="col-span-3 rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-900"
                    />
                    <span className="col-span-3 text-xs text-gray-500 truncate">{param.unit}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditableParams((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="col-span-1 text-gray-400 hover:text-red-500"
                    >
                      <FiX className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowParamEditor(false)}
                    className="px-3 py-1.5 text-xs text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnalyze(selectedReport, editableParams)}
                    disabled={analyzingId === selectedReport._id}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                  >
                    Save & Re-analyze
                  </button>
                </div>
              </div>
            )}

            {/* Extracted Parameters Cards */}
            {selectedReport.extractedParameters?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedReport.extractedParameters.map((param) => (
                  <div
                    key={param.key}
                    className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900 text-sm">{param.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          STATUS_BADGE[param.status] || STATUS_BADGE.Normal
                        }`}
                      >
                        {param.status === 'Normal' ? (
                          <FiCheckCircle className="h-3 w-3" />
                        ) : (
                          <FiAlertCircle className="h-3 w-3" />
                        )}
                        {STATUS_TEXT[param.status] || 'Within range'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {param.value}{' '}
                      <span className="text-xs font-normal text-gray-500">{param.unit}</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      Reference: {param.referenceRange || 'Standard clinical range'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-600">
                No numeric parameters were detected automatically from this file. Click{' '}
                <button
                  type="button"
                  onClick={() => openParamEditor(selectedReport)}
                  className="text-blue-600 font-medium underline"
                >
                  Edit / Add Parameters
                </button>{' '}
                to enter your values for AI analysis.
              </div>
            )}

            {/* AI-generated Explanation */}
            {selectedReport.analysis?.explanations?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-gray-900">AI-Generated Explanation</h4>
                <ul className="space-y-2 bg-blue-50/50 border border-blue-100 rounded-xl p-4">
                  {selectedReport.analysis.explanations.map((line, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-800">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* AI Insight Details */}
            {selectedReport.analysis?.insights?.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-gray-900">AI Insights & Questions for Your Doctor</h4>
                <div className="space-y-3">
                  {selectedReport.analysis.insights.map((insight, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-gray-100 bg-white space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900 text-sm">
                          {insight.parameter}
                        </span>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            STATUS_BADGE[insight.status] || STATUS_BADGE.Normal
                          }`}
                        >
                          {STATUS_TEXT[insight.status] || 'Within range'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">
                        <strong className="text-gray-800">What it measures:</strong>{' '}
                        {insight.whatItMeasures}
                      </p>
                      <p className="text-xs text-gray-600">
                        <strong className="text-gray-800">Why it matters:</strong>{' '}
                        {insight.whyItMatters}
                      </p>
                      {insight.questionsForDoctor?.length > 0 && (
                        <div className="pt-1">
                          <p className="text-xs font-semibold text-gray-800 mb-1">
                            Questions to discuss with your doctor:
                          </p>
                          <ul className="list-disc list-inside text-xs text-gray-600 space-y-0.5">
                            {insight.questionsForDoctor.map((q, qIdx) => (
                              <li key={qIdx}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* File Preview Modal */}
      {previewReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900">{previewReport.title}</h3>
                <p className="text-xs text-gray-500">
                  {previewReport.fileName} · {previewReport.fileType}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/patient/reports/${previewReport._id}/file`}
                  download={previewReport.fileName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100"
                >
                  <FiDownload className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewReport(null)}
                  className="p-1.5 text-gray-500 hover:text-gray-800"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-gray-100 p-4 flex items-center justify-center min-h-[400px]">
              {previewReport.fileType === 'PDF' ? (
                <iframe
                  src={`/api/patient/reports/${previewReport._id}/file`}
                  title={previewReport.title}
                  className="w-full h-[70vh] rounded-lg bg-white"
                />
              ) : (
                <img
                  src={`/api/patient/reports/${previewReport._id}/file`}
                  alt={previewReport.title}
                  className="max-h-[70vh] rounded-lg shadow object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalReports;
