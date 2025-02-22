'use client';
import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { FiDollarSign, FiTrendingUp, FiPackage } from 'react-icons/fi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import axios from 'axios';
import { motion } from 'framer-motion';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState({
    monthly: [],
    topItems: []
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const response = await axios.get('/api/admin/analytics/inventory');
      setSalesData(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const monthlySalesConfig = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Monthly Sales Trend',
        color: '#fff'
      }
    },
    scales: {
      y: {
        ticks: { color: '#fff' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      },
      x: {
        ticks: { color: '#fff' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      }
    }
  };

  const monthlySalesData = {
    labels: salesData.monthly.map(item => item.month),
    datasets: [
      {
        label: 'Sales Amount (₹)',
        data: salesData.monthly.map(item => item.total),
        borderColor: 'rgb(124, 58, 237)',
        backgroundColor: 'rgba(124, 58, 237, 0.5)',
        tension: 0.4
      }
    ]
  };

  const topItemsData = {
    labels: salesData.topItems.map(item => item.name),
    datasets: [
      {
        label: 'Units Sold',
        data: salesData.topItems.map(item => item.soldQuantity),
        backgroundColor: 'rgba(124, 58, 237, 0.8)',
        borderColor: 'rgb(124, 58, 237)',
        borderWidth: 1
      },
      {
        label: 'Initial Stock',
        data: salesData.topItems.map(item => item.initialStock),
        backgroundColor: 'rgba(6, 182, 212, 0.8)',
        borderColor: 'rgb(6, 182, 212)',
        borderWidth: 1
      }
    ]
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
        Inventory Analytics
      </h2>

      {/* Revenue Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-100">
                ₹{salesData.summary?.totalRevenue?.toFixed(2) || '0.00'}
              </h3>
            </div>
            <div className="p-3 bg-violet-500/20 rounded-full">
              <FiDollarSign className="h-6 w-6 text-violet-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Sales</p>
              <h3 className="text-2xl font-bold text-gray-100">
                {salesData.summary?.totalSales || 0}
              </h3>
            </div>
            <div className="p-3 bg-cyan-500/20 rounded-full">
              <FiTrendingUp className="h-6 w-6 text-cyan-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Order Value</p>
              <h3 className="text-2xl font-bold text-gray-100">
                ₹{salesData.summary?.averageOrderValue?.toFixed(2) || '0.00'}
              </h3>
            </div>
            <div className="p-3 bg-green-500/20 rounded-full">
              <FiPackage className="h-6 w-6 text-green-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly Sales Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6"
        >
          <Line options={monthlySalesConfig} data={monthlySalesData} />
        </motion.div>

        {/* Top Selling Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-100">Top Selling Items</h3>
          </div>
          <Bar
            data={topItemsData}
            options={{
              responsive: true,
              scales: {
                y: {
                  ticks: { color: '#fff' },
                  grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                  ticks: { color: '#fff' },
                  grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
              },
              plugins: {
                legend: {
                  labels: { color: '#fff' }
                }
              }
            }}
          />
          <div className="mt-4 space-y-2">
            {salesData.topItems.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-gray-400">{item.name}</span>
                <span className="text-violet-400">
                  Revenue: ₹{item.totalRevenue?.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
