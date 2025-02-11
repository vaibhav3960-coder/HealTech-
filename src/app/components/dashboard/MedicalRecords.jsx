'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFileText, FiDownload, FiEye, FiEyeOff } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await axios.get('/api/medical-records');
      setRecords(response.data);
    } catch (error) {
      toast.error('Failed to fetch medical records');
    } finally {
      setLoading(false);
    }
  };

  const toggleRecord = (recordId) => {
    setSelectedRecord(selectedRecord?._id === recordId ? null : records.find(r => r._id === recordId));
  };

  const generatePDF = (record) => {
    try {
      const doc = new jsPDF();
      const patientName = record.patientId?.fullName || 'Unknown Patient';
      
      // Add title
      doc.setFontSize(20);
      doc.text('Medical Record', 105, 15, { align: 'center' });
      
      // Add basic info
      doc.setFontSize(12);
      doc.text(`Patient Name: ${patientName}`, 20, 30);
      doc.text(`Record Type: ${record.type}`, 20, 40);
      doc.text(`Date: ${new Date(record.date).toLocaleDateString()}`, 20, 50);
      
      // Add diagnosis and treatment
      doc.text('Diagnosis:', 20, 65);
      doc.setFontSize(10);
      const diagnosisLines = doc.splitTextToSize(record.diagnosis || 'N/A', 170);
      doc.text(diagnosisLines, 20, 75);
      
      doc.setFontSize(12);
      doc.text('Treatment:', 20, 95);
      doc.setFontSize(10);
      const treatmentLines = doc.splitTextToSize(record.treatment || 'N/A', 170);
      doc.text(treatmentLines, 20, 105);

      // Add medications table if exists
      if (record.medications && record.medications.length > 0) {
        doc.setFontSize(12);
        doc.text('Medications:', 20, 130);
        
        const tableData = record.medications.map(med => [
          med.name || 'N/A',
          med.dosage || 'N/A',
          med.duration || 'N/A'
        ]);

        doc.autoTable({
          startY: 135,
          head: [['Medicine Name', 'Dosage', 'Duration']],
          body: tableData,
          margin: { left: 20 },
          theme: 'grid'
        });
      }

      // Save the PDF
      doc.save(`${patientName.replace(/\s+/g, '_')}_medical_record.pdf`);
      toast.success('PDF generated successfully');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Medical Records</h2>

      {/* Records List */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="space-y-4">
          {records.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No medical records found.</p>
          ) : (
            records.map((record, index) => (
              <motion.div
                key={record._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border border-gray-100 rounded-xl p-4 hover:bg-blue-50/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex space-x-4">
                    <div className="h-12 w-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                      <FiFileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">{record.type}</h4>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-sm text-gray-500">
                          Patient: {record.patientId?.fullName || 'Unknown Patient'}
                        </span>
                        <span className="text-sm text-gray-500">
                          Date: {new Date(record.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => generatePDF(record)}
                      className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"
                    >
                      <FiDownload className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => toggleRecord(record._id)}
                      className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"
                    >
                      {selectedRecord?._id === record._id ? (
                        <FiEyeOff className="h-5 w-5" />
                      ) : (
                        <FiEye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              
                {/* Details Section */}
                <AnimatePresence>
                  {selectedRecord?._id === record._id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 pl-16 overflow-hidden"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <h5 className="font-medium text-gray-700">Diagnosis</h5>
                          <p className="text-gray-600">{record.diagnosis}</p>
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-700">Treatment</h5>
                          <p className="text-gray-600">{record.treatment}</p>
                        </div>
                        {record.medications?.length > 0 && (
                          <div className="col-span-2">
                            <h5 className="font-medium text-gray-700 mb-2">Medications</h5>
                            <div className="grid grid-cols-3 gap-4">
                              {record.medications.map((med, idx) => (
                                <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                                  <p className="font-medium">{med.name}</p>
                                  <p className="text-sm text-gray-600">Dosage: {med.dosage}</p>
                                  <p className="text-sm text-gray-600">Duration: {med.duration}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicalRecords;
