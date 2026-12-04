'use client';
import React from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  FiCalendar,
  FiActivity,
  FiArrowRight,
  FiFileText,
  FiUpload,
  FiTrendingUp,
  FiClipboard
} from 'react-icons/fi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const Overview = ({
  dashboardData,
  onOpenSymptomAssistant,
  onNavigateTab
}) => {
  if (!dashboardData) {
    return <div>Loading...</div>;
  }

  const monthly = dashboardData.analytics?.monthlyActivity || [];
  const paramCounts = dashboardData.analytics?.parameterStatusCounts || {
    normal: 0,
    low: 0,
    high: 0
  };
  const totalParams = paramCounts.normal + paramCounts.low + paramCounts.high;

  const activityChartData = {
    labels: monthly.map((m) => m.label),
    datasets: [
      {
        label: 'Reports',
        data: monthly.map((m) => m.reports),
        backgroundColor: 'rgba(37, 99, 235, 0.8)',
        borderRadius: 6
      },
      {
        label: 'Appointments',
        data: monthly.map((m) => m.appointments),
        backgroundColor: 'rgba(124, 58, 237, 0.8)',
        borderRadius: 6
      },
      {
        label: 'Prescriptions',
        data: monthly.map((m) => m.prescriptions),
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderRadius: 6
      }
    ]
  };

  const parameterChartData = {
    labels: ['Within Range', 'Below Range', 'Above Range'],
    datasets: [
      {
        data: [paramCounts.normal, paramCounts.low, paramCounts.high],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 0
      }
    ]
  };

  const stats = [
    {
      label: 'Medical Reports',
      value: dashboardData.medicalReportsCount ?? 0,
      sub: `${dashboardData.analyzedReportsCount ?? 0} AI analyzed`,
      icon: FiFileText,
      accent: 'text-blue-600 bg-blue-50',
      tab: 'medical-reports'
    },
    {
      label: 'Appointments',
      value: dashboardData.totalAppointments ?? 0,
      sub: `${dashboardData.upcomingAppointments ?? 0} upcoming · ${dashboardData.pastAppointments ?? 0} past`,
      icon: FiCalendar,
      accent: 'text-violet-600 bg-violet-50',
      tab: 'appointments'
    },
    {
      label: 'Prescriptions',
      value: dashboardData.prescriptions ?? 0,
      sub: `${dashboardData.medicalRecords ?? 0} clinical records`,
      icon: FiClipboard,
      accent: 'text-emerald-600 bg-emerald-50',
      tab: 'records'
    },
    {
      label: 'Analyzed Markers',
      value: totalParams,
      sub: totalParams > 0 ? `${paramCounts.normal} within range` : 'Upload a report to analyze',
      icon: FiTrendingUp,
      accent: 'text-indigo-600 bg-indigo-50',
      tab: 'report-comparison'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Patient Dashboard Header */}
      <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
            Patient Dashboard
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Patient: {dashboardData.fullname || 'User'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Patient ID:{' '}
            <span className="font-semibold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-md">
              {dashboardData.patientCode || 'P1000'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {onNavigateTab && (
            <>
              <button
                type="button"
                onClick={() => onNavigateTab('medical-reports')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-medium shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
              >
                <FiUpload className="h-4 w-4" />
                <span>Upload Report</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('report-comparison')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-800 text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                <FiTrendingUp className="h-4 w-4 text-blue-600" />
                <span>Compare Trends</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, index) => (
          <motion.button
            key={stat.label}
            type="button"
            onClick={() => onNavigateTab?.(stat.tab)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className="text-left bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 hover:border-blue-200 hover:shadow-sm transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600">{stat.label}</span>
              <span className={`h-9 w-9 rounded-xl flex items-center justify-center ${stat.accent}`}>
                <stat.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.sub}</p>
          </motion.button>
        ))}
      </div>

      {/* AI Symptom Assistant Banner */}
      {onOpenSymptomAssistant && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 p-6 text-white shadow-lg shadow-blue-500/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center flex-shrink-0">
              <FiActivity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">AI-Powered Symptom Assistant</h3>
              <p className="text-sm text-blue-100 mt-0.5">
                Not sure which specialist to see? Describe your symptoms to get department recommendations and book quickly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSymptomAssistant}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-colors whitespace-nowrap"
          >
            <span>Check Symptoms</span>
            <FiArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {/* Analytics Dashboard Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Health Activity Analytics</h3>
              <p className="text-xs text-gray-500">Last 6 months of reports, appointments & prescriptions</p>
            </div>
          </div>
          <Bar
            data={activityChartData}
            options={{
              responsive: true,
              plugins: { legend: { position: 'bottom' } },
              scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } },
                x: { grid: { display: false } }
              }
            }}
          />
        </div>

        <div className="lg:col-span-4 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Analyzed Biomarkers</h3>
            <p className="text-xs text-gray-500 mb-4">Distribution across uploaded reports</p>
          </div>
          {totalParams > 0 ? (
            <div className="max-w-[220px] mx-auto w-full">
              <Doughnut
                data={parameterChartData}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'bottom' } }
                }}
              />
            </div>
          ) : (
            <div className="text-center py-10 text-sm text-gray-500">
              Analyze a lab report to see parameter status distribution.
            </div>
          )}
        </div>
      </div>

      {/* Medical Reports Storage Preview + Recent Appointment History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stored Medical Reports */}
        <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Medical Records</h3>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('medical-reports')}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                View All
              </button>
            )}
          </div>
          <div className="space-y-3">
            {(dashboardData.recentReports || []).map((report) => (
              <div
                key={report._id}
                onClick={() => onNavigateTab?.('medical-reports')}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-blue-50/40 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <FiFileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-gray-900 truncate">{report.title}</h4>
                    <p className="text-xs text-gray-500">
                      {new Date(report.reportDate).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}{' '}
                      · {report.fileType}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                    report.status === 'Analyzed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {report.status}
                </span>
              </div>
            ))}
            {(!dashboardData.recentReports || dashboardData.recentReports.length === 0) && (
              <p className="text-gray-500 text-center py-6 text-sm">
                No medical reports uploaded yet.
              </p>
            )}
          </div>
        </div>

        {/* Appointment & Consultation History */}
        <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Appointment & Consultation History</h3>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('appointments')}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Manage
              </button>
            )}
          </div>
          <div className="space-y-3">
            {(dashboardData.recentActivity || []).map((activity, index) => (
              <div
                key={activity.id || index}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-blue-50/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0">
                    <FiCalendar className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">{activity.title}</h4>
                    <p className="text-xs text-gray-500 truncate">
                      {activity.doctorName}
                      {activity.specialization ? ` (${activity.specialization})` : ''} ·{' '}
                      {new Date(activity.datetime).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap ${
                    activity.status === 'approved' || activity.status === 'completed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : activity.status === 'cancelled'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-blue-50 text-blue-700'
                  }`}
                >
                  {activity.status}
                </span>
              </div>
            ))}
            {(!dashboardData.recentActivity || dashboardData.recentActivity.length === 0) && (
              <p className="text-gray-500 text-center py-6 text-sm">No appointment history yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
