'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiDownload, FiTrash, FiClock } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const MedicineReceipts = () => {
  const [medicines, setMedicines] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [receipts, setReceipts] = useState([]);
  const [loadingReceipts, setLoadingReceipts] = useState(true);

  useEffect(() => {
    fetchMedicines();
    fetchReceipts();
  }, []);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/inventory', {
        params: {
          category: 'Medicine'
        }
      });
      
      if (response.data && Array.isArray(response.data)) {
        // Filter out medicines with no price or quantity
        const availableMedicines = response.data.filter(med => 
          med.price > 0 && med.quantity > 0
        );
        setMedicines(availableMedicines);
      } else {
        setMedicines([]);
        toast.error('Invalid data received from server');
      }
    } catch (error) {
      console.error('Fetch medicines error:', error);
      toast.error('Failed to fetch medicines');
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceipts = async () => {
    try {
      setLoadingReceipts(true);
      const response = await axios.get('/api/admin/receipts');
      setReceipts(response.data);
    } catch (error) {
      console.error('Fetch receipts error:', error);
      toast.error('Failed to fetch receipts');
    } finally {
      setLoadingReceipts(false);
    }
  };

  const addItem = (medicine) => {
    setSelectedItems([
      ...selectedItems,
      {
        medicineId: medicine._id,
        name: medicine.name,
        quantity: 1,
        unitPrice: medicine.price,
        total: medicine.price
      }
    ]);
  };

  const updateQuantity = (index, quantity) => {
    const newItems = [...selectedItems];
    newItems[index].quantity = quantity;
    newItems[index].total = quantity * newItems[index].unitPrice;
    setSelectedItems(newItems);
  };

  const removeItem = (index) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.12; // 12% GST
    return { subtotal, tax, total: subtotal + tax };
  };

  const generateReceipt = async () => {
    if (!patientName || selectedItems.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    const receiptData = {
      patientName,
      items: selectedItems,
      ...calculateTotal()
    };

    try {
      const response = await axios.post('/api/admin/receipts', receiptData);
      toast.success('Receipt generated successfully');
      setSelectedItems([]);
      setPatientName('');
      setShowModal(false);
      fetchReceipts(); // Refresh receipts list
    } catch (error) {
      toast.error('Failed to generate receipt');
    }
  };

  const generatePDF = (receiptId) => {
    const element = document.getElementById('receipt-preview');
    const opt = {
      margin: 1,
      filename: `receipt-${receiptId}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().from(element).set(opt).save();
  };

  const downloadReceipt = async (receipt) => {
    try {
      // Dynamically import html2pdf.js only when needed
      const html2pdf = (await import('html2pdf.js')).default;
      
      // Create receipt HTML with adjusted styling
      const receiptHTML = `
        <div style="padding: 20px; max-width: 700px; margin: 0 auto; font-family: Arial, sans-serif;">
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 20px;">
            <img src="/images/hospital-logo.png" style="width: 100px; margin-bottom: 15px;" />
            <h2 style="color: #1a365d; margin: 0; font-size: 20px;">HMS Hospital</h2>
            <p style="color: #4a5568; margin: 3px 0; font-size: 12px;">ISO 9001:2015 Certified Institution</p>
            <p style="color: #4a5568; margin: 3px 0; font-size: 12px;">123 Healthcare Avenue, Medical District</p>
            <p style="color: #4a5568; margin: 3px 0; font-size: 12px;">Phone: (555) 123-4567</p>
          </div>

          <!-- Receipt Title -->
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #1a365d; font-size: 22px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">
              Medical Receipt
            </h1>
          </div>

          <!-- Receipt Details -->
          <div style="margin-bottom: 20px; display: flex; justify-content: space-between; font-size: 12px;">
            <div>
              <p style="margin: 3px 0;"><strong>Receipt Number:</strong> ${receipt.receiptNumber}</p>
              <p style="margin: 3px 0;"><strong>Patient Name:</strong> ${receipt.patientName}</p>
            </div>
            <div style="text-align: right;">
              <p style="margin: 3px 0;"><strong>Date:</strong> ${new Date(receipt.date).toLocaleDateString()}</p>
              <p style="margin: 3px 0;"><strong>Time:</strong> ${new Date(receipt.date).toLocaleTimeString()}</p>
            </div>
          </div>

          <!-- Items Table -->
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 12px;">
            <thead>
              <tr style="background-color: #2c5282; color: white;">
                <th style="padding: 8px; text-align: left; border: 1px solid #e2e8f0;">Item Description</th>
                <th style="padding: 8px; text-align: center; border: 1px solid #e2e8f0;">Quantity</th>
                <th style="padding: 8px; text-align: right; border: 1px solid #e2e8f0;">Unit Price</th>
                <th style="padding: 8px; text-align: right; border: 1px solid #e2e8f0;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${receipt.items.map((item, index) => `
                <tr style="background-color: ${index % 2 === 0 ? '#f7fafc' : '#fff'}">
                  <td style="padding: 8px; border: 1px solid #e2e8f0;">${item.name}</td>
                  <td style="padding: 8px; text-align: center; border: 1px solid #e2e8f0;">${item.quantity}</td>
                  <td style="padding: 8px; text-align: right; border: 1px solid #e2e8f0;">₹${item.unitPrice.toFixed(2)}</td>
                  <td style="padding: 8px; text-align: right; border: 1px solid #e2e8f0;">₹${item.total.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <!-- Summary -->
          <div style="margin-left: auto; width: 250px; margin-bottom: 30px; font-size: 12px;">
            <div style="display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #4a5568;">Subtotal:</span>
              <span style="font-weight: 500;">₹${receipt.subtotal.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #e2e8f0;">
              <span style="color: #4a5568;">GST (12%):</span>
              <span style="font-weight: 500;">₹${receipt.tax.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 2px solid #2c5282;">
              <span style="font-weight: bold; color: #1a365d;">Total Amount:</span>
              <span style="font-weight: bold; color: #2c5282;">₹${receipt.total.toFixed(2)}</span>
            </div>
          </div>

          <!-- Footer -->
          <div style="margin-top: 30px; text-align: center; color: #4a5568; border-top: 1px solid #e2e8f0; padding-top: 15px; font-size: 11px;">
            <p style="margin: 3px 0;">Thank you for choosing HMS Hospital</p>
            <p style="margin: 3px 0;">For any queries, please contact our billing department</p>
            <p style="margin: 3px 0;">Phone: (555) 123-4567 | Email: billing@hmshospital.com</p>
          </div>

          <!-- Terms -->
          <div style="margin-top: 15px; font-size: 10px; color: #718096;">
            <p style="margin: 2px 0;">* This is a computer-generated receipt and does not require a signature</p>
            <p style="margin: 2px 0;">* Please retain this receipt for your records</p>
          </div>
        </div>
      `;

      // Create a temporary container
      const element = document.createElement('div');
      element.innerHTML = receiptHTML;
      document.body.appendChild(element);

      // Generate PDF with adjusted options
      const opt = {
        margin: [0.3, 0.3],
        filename: `HMS_Receipt_${receipt.receiptNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2,
          letterRendering: true,
          useCORS: true,
          scrollY: 0
        },
        jsPDF: { 
          unit: 'in', 
          format: 'a4', 
          orientation: 'portrait',
          compress: true,
          putOnlyUsedFonts: true
        },
        pagebreak: { mode: 'avoid-all' }
      };

      html2pdf().from(element).set(opt).save().then(() => {
        document.body.removeChild(element);
      });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
          Medicine Receipts
        </h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center px-4 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-xl"
        >
          <FiPlus className="mr-2" />
          New Receipt
        </button>
      </div>

      {/* Receipts List */}
      <div className="bg-gray-800/50 backdrop-blur-xl border border-white/10 rounded-xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Receipt Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Patient Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Total Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {receipts.map((receipt) => (
                <tr key={receipt._id} className="hover:bg-gray-700/50">
                  <td className="px-6 py-4 text-sm text-gray-200">{receipt.receiptNumber}</td>
                  <td className="px-6 py-4 text-sm text-gray-200">{receipt.patientName}</td>
                  <td className="px-6 py-4 text-sm text-gray-200">
                    {new Date(receipt.date).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-200">₹{receipt.total.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => downloadReceipt(receipt)}
                      className="text-violet-400 hover:text-violet-300"
                    >
                      <FiDownload className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">Generate Receipt</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Patient Name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 text-white"
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-white">Available Medicines</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {medicines.map(medicine => (
                      <div
                        key={medicine._id}
                        className="flex justify-between items-center p-2 bg-gray-700 rounded"
                      >
                        <span className="text-gray-200">{medicine.name} - ₹{medicine.price?.toFixed(2)}</span>
                        <button
                          onClick={() => addItem(medicine)}
                          className="text-violet-400 hover:text-violet-300"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div id="receipt-preview" className="space-y-2">
                  <h4 className="font-medium text-white">Selected Items</h4>
                  {selectedItems.map((item, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-gray-700 rounded">
                      <span className="text-gray-200">{item.name}</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(index, parseInt(e.target.value))}
                        className="w-20 p-1 rounded bg-gray-600 text-white"
                      />
                      <span className="text-gray-200">₹{item.total.toFixed(2)}</span>
                      <button
                        onClick={() => removeItem(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FiTrash />
                      </button>
                    </div>
                  ))}

                  {selectedItems.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-gray-600 pt-4">
                      <div className="flex justify-between text-gray-200">
                        <span>Subtotal:</span>
                        <span>₹{calculateTotal().subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-gray-200">
                        <span>GST (12%):</span>
                        <span>₹{calculateTotal().tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-white">
                        <span>Total:</span>
                        <span>₹{calculateTotal().total.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-4 mt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={generateReceipt}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                >
                  Generate Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineReceipts;
