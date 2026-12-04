'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiAlertTriangle,
  FiCpu,
  FiFilePlus
} from 'react-icons/fi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

const TREND_BADGES = {
  Increasing: {
    icon: FiTrendingUp,
    style: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  Decreasing: {
    icon: FiTrendingDown,
    style: 'bg-violet-50 text-violet-700 border-violet-200'
  },
  Stable: {
    icon: FiMinus,
    style: 'bg-gray-100 text-gray-700 border-gray-200'
  },
  'Single Reading': {
    icon: FiMinus,
    style: 'bg-gray-50 text-gray-500 border-gray-200'
  }
};

const STATUS_PILL = {
  Low: 'bg-amber-50 text-amber-700',
  High: 'bg-red-50 text-red-700',
  Normal: 'bg-emerald-50 text-emerald-700'
};

const ReportComparison = ({ onReportsUpdated }) => {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [selectedParamKey, setSelectedParamKey] = useState('all');

  useEffect(() => {
    fetchComparison();
  }, []);

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/patient/reports/compare', {
        withCredentials: true
      });
      setComparison(response.data);
    } catch (error) {
      console.error('Comparison error:', error);
      toast.error('Failed to load historical report comparison');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSamples = async () => {
    try {
      setSeeding(true);
      await axios.post(
        '/api/patient/reports',
        { action: 'seed-samples' },
        { withCredentials: true }
      );
      toast.success('Loaded 3 monthly blood reports (September, October, November)');
      await fetchComparison();
      onReportsUpdated?.();
    } catch (error) {
      toast.error('Failed to load sample reports');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const hasEnoughReports = comparison && comparison.reportCount >= 2;
  const visibleComparisons =
    selectedParamKey === 'all'
      ? comparison?.comparisons || []
      : (comparison?.comparisons || []).filter((c) => c.key === selectedParamKey);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
            <FiCpu className="h-3.5 w-3.5" />
            <span>AI Historical Report Comparison</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Longitudinal Lab Trends</h2>
          <p className="text-sm text-gray-600 mt-1">
            Compare lab values across multiple months or years to spot trends and persistent abnormalities.
          </p>
        </div>

        {!hasEnoughReports && (
          <button
            type="button"
            onClick={handleLoadSamples}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-medium shadow-md"
          >
            <FiFilePlus className="h-4 w-4" />
            <span>{seeding ? 'Loading Samples...' : 'Load 3 Sample Reports (Sep–Nov)'}</span>
          </button>
        )}
      </div>

      {!comparison || comparison.reportCount === 0 ? (
        <div className="bg-white/70 backdrop-blur-xl border border-gray-100 rounded-2xl p-8 text-center space-y-3">
          <p className="text-gray-700 font-medium">
            No analyzed medical reports with numeric parameters yet.
          </p>
          <p className="text-sm text-gray-500">
            Upload and analyze at least 2 reports in <strong>Medical Reports & AI</strong>, or load the 3 sample monthly reports above to visualize trends.
          </p>
        </div>
      ) : (
        <>
          {/* Persistent Abnormal Values Alert */}
          {comparison.persistentAbnormals?.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 space-y-2"
            >
              <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                <FiAlertTriangle className="h-5 w-5 text-amber-600" />
                <span>Persistent Abnormal Values Highlighted</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {comparison.persistentAbnormals.map((item) => (
                  <div
                    key={item.key}
                    className="bg-white/80 rounded-xl p-3 border border-amber-200 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                      <p className="text-xs text-gray-600">
                        Out of range in {item.abnormalCount} of {item.totalReadings} reports (Ref:{' '}
                        {item.referenceRange})
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        STATUS_PILL[item.latestStatus] || STATUS_PILL.Low
                      }`}
                    >
                      Latest: {item.latestValue} {item.unit}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* AI Summary of Changes */}
          {comparison.summaryHighlights?.length > 0 && (
            <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 space-y-3">
              <h3 className="text-lg font-bold text-gray-900">AI Summary of Changes</h3>
              <ul className="space-y-2">
                {comparison.summaryHighlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 flex-shrink-0" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Multi-Month Parameter Comparison Table */}
          <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-6 overflow-x-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Parameter Comparison Across {comparison.reportCount} Reports
            </h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="py-3 pr-4">Parameter</th>
                  {comparison.timeline.map((col) => (
                    <th key={col.reportId} className="py-3 px-3 whitespace-nowrap">
                      {col.shortLabel}
                    </th>
                  ))}
                  <th className="py-3 px-3 whitespace-nowrap">vs Previous</th>
                  <th className="py-3 px-3">Trend</th>
                  <th className="py-3 pl-3">Latest Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {comparison.comparisons.map((row) => {
                  const trendMeta = TREND_BADGES[row.trend] || TREND_BADGES.Stable;
                  const TrendIcon = trendMeta.icon;
                  return (
                    <tr key={row.key} className="hover:bg-gray-50/60">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-gray-900">{row.name}</div>
                        <div className="text-xs text-gray-500">Ref: {row.referenceRange}</div>
                      </td>
                      {row.values.map((cell, idx) => (
                        <td key={idx} className="py-3.5 px-3 whitespace-nowrap">
                          {cell ? (
                            <span
                              className={`font-medium ${
                                cell.status === 'Normal'
                                  ? 'text-gray-900'
                                  : cell.status === 'Low'
                                  ? 'text-amber-700'
                                  : 'text-red-600'
                              }`}
                            >
                              {cell.value} <span className="text-xs text-gray-400">{row.unit}</span>
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      ))}
                      <td className="py-3.5 px-3 whitespace-nowrap text-xs font-medium text-gray-700">
                        {row.deltaFromPrevious === null ? (
                          <span className="text-gray-400">—</span>
                        ) : (
                          <span>
                            {row.deltaFromPrevious > 0 ? '+' : ''}
                            {row.deltaFromPrevious} {row.unit}
                            {row.pctFromPrevious !== null
                              ? ` (${row.pctFromPrevious > 0 ? '+' : ''}${row.pctFromPrevious}%)`
                              : ''}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${trendMeta.style}`}
                        >
                          <TrendIcon className="h-3.5 w-3.5" />
                          {row.trend}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            STATUS_PILL[row.latestStatus] || STATUS_PILL.Normal
                          }`}
                        >
                          {row.latestStatus === 'Normal'
                            ? 'Within range'
                            : row.latestStatus === 'Low'
                            ? 'Below range'
                            : 'Above range'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Graphs for Each Parameter */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="text-lg font-bold text-gray-900">Parameter Trend Graphs</h3>
              <select
                value={selectedParamKey}
                onChange={(e) => setSelectedParamKey(e.target.value)}
                className="rounded-xl bg-white border border-gray-200 px-3 py-2 text-sm text-gray-800"
              >
                <option value="all">All Tracked Parameters</option>
                {comparison.comparisons.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleComparisons.map((series) => {
                const labels = comparison.timeline.map((t) => t.shortLabel);
                const dataPoints = series.values.map((v) => (v ? v.value : null));

                const chartData = {
                  labels,
                  datasets: [
                    {
                      label: `${series.name} (${series.unit})`,
                      data: dataPoints,
                      borderColor: '#4f46e5',
                      backgroundColor: 'rgba(79, 70, 229, 0.12)',
                      fill: true,
                      tension: 0.35,
                      pointRadius: 5,
                      pointBackgroundColor: series.values.map((v) =>
                        !v
                          ? '#9ca3af'
                          : v.status === 'Normal'
                          ? '#10b981'
                          : v.status === 'Low'
                          ? '#f59e0b'
                          : '#ef4444'
                      ),
                      spanGaps: true
                    }
                  ]
                };

                const options = {
                  responsive: true,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => `${ctx.parsed.y} ${series.unit}`
                      }
                    }
                  },
                  scales: {
                    y: {
                      grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                      grid: { display: false }
                    }
                  }
                };

                return (
                  <div
                    key={series.key}
                    className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-gray-900">{series.name}</h4>
                        <p className="text-xs text-gray-500">
                          Reference: {series.referenceRange}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          STATUS_PILL[series.latestStatus] || STATUS_PILL.Normal
                        }`}
                      >
                        Latest: {series.latestValue} {series.unit}
                      </span>
                    </div>
                    <Line data={chartData} options={options} />
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportComparison;
