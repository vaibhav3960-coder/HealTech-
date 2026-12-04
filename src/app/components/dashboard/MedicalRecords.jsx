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
  const [filterMode, setFilterMode] = useState('all');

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
      
      // Set initial font styles
      doc.setFont('helvetica', 'normal');
      
      // Add hospital logo with better positioning
      doc.addImage('/images/hospital-logo.png', 'PNG', 10, 10, 40, 25);
      
      // Header information with professional styling
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text('Hospital Registration No: HMS-2023-001', 160, 15, { align: 'right' });
      doc.text('ISO 9001:2015 Certified Institution', 160, 22, { align: 'right' });
      
      // Professional separator line
      doc.setDrawColor(0, 67, 134);
      doc.setLineWidth(0.5);
      doc.line(10, 40, 200, 40);
      
      // Document title with enhanced styling
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 67, 134);
      doc.text('MEDICAL RECORD', 105, 55, { align: 'center' });
      
      // Patient Information Box
      const boxY = 65;
      doc.setDrawColor(0, 67, 134);
      doc.setFillColor(247, 250, 255);
      doc.roundedRect(10, boxY, 190, 40, 3, 3, 'FD');
      
      // Patient Information Header
      doc.setFontSize(12);
      doc.setTextColor(0, 67, 134);
      doc.text('PATIENT DETAILS', 15, boxY + 10);
      
      // Patient Information Content
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(40, 40, 40);
      
      // Left column
      const leftX = 15;
      doc.text([
        `Patient Name: ${patientName}`,
        `Patient ID: ${record.patientId?._id || 'N/A'}`,
        `Gender: ${record.patientId?.gender || 'N/A'}`
      ], leftX, boxY + 20);
      
      // Right column
      const rightX = 110;
      doc.text([
        `Date of Record: ${new Date(record.date).toLocaleDateString()}`,
        `Age: ${record.patientId?.age || 'N/A'}`,
        `Contact: ${record.patientId?.phone || 'N/A'}`
      ], rightX, boxY + 20);
      
      // Clinical Details Section
      const clinicalY = boxY + 55;
      doc.setDrawColor(0, 67, 134);
      doc.setFillColor(247, 250, 255);
      doc.roundedRect(10, clinicalY, 190, 60, 3, 3, 'FD');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0, 67, 134);
      doc.text('CLINICAL ASSESSMENT', 15, clinicalY + 10);
      
      // Diagnosis
      doc.setFontSize(10);
      doc.setTextColor(40, 40, 40);
      doc.setFont('helvetica', 'bold');
      doc.text('Diagnosis:', 15, clinicalY + 20);
      doc.setFont('helvetica', 'normal');
      const diagnosisLines = doc.splitTextToSize(record.diagnosis || 'N/A', 180);
      doc.text(diagnosisLines, 15, clinicalY + 30);
      
      // Clinical Notes
      doc.setFont('helvetica', 'bold');
      doc.text('Clinical Notes:', 15, clinicalY + 45);
      doc.setFont('helvetica', 'normal');
      const notesLines = doc.splitTextToSize(record.doctorNotes || 'N/A', 180);
      doc.text(notesLines, 15, clinicalY + 55);
      
      // Treatment Plan Section
      const treatmentY = clinicalY + 70;
      doc.setDrawColor(0, 67, 134);
      doc.setFillColor(247, 250, 255);
      doc.roundedRect(10, treatmentY, 190, 40, 3, 3, 'FD');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0, 67, 134);
      doc.text('TREATMENT PLAN', 15, treatmentY + 10);
      
      doc.setFontSize(10);
      doc.setTextColor(40, 40, 40);
      doc.setFont('helvetica', 'normal');
      const treatmentLines = doc.splitTextToSize(record.treatment || 'N/A', 180);
      doc.text(treatmentLines, 15, treatmentY + 20);
      
      // Medications Table
      if (record.medications && record.medications.length > 0) {
        doc.autoTable({
          startY: treatmentY + 50,
          head: [['Medication', 'Dosage', 'Frequency', 'Duration', 'Instructions']],
          body: record.medications.map(med => [
            med.name || 'N/A',
            med.dosage || 'N/A',
            `${med.quantity || ''} ${med.unit || ''} per dose`,
            med.duration || 'N/A',
            med.instructions || 'N/A'
          ]),
          headStyles: {
            fillColor: [0, 67, 134],
            textColor: 255,
            fontSize: 10,
            halign: 'center',
            fontStyle: 'bold'
          },
          bodyStyles: {
            fontSize: 9,
            textColor: [40, 40, 40],
            lineColor: [220, 220, 220]
          },
          alternateRowStyles: {
            fillColor: [247, 250, 255]
          },
          margin: { left: 10, right: 10 },
          theme: 'grid'
        });
      }
      
      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        
        // Footer line
        doc.setDrawColor(0, 67, 134);
        doc.setLineWidth(0.5);
        doc.line(10, 280, 200, 280);
        
        // Footer content
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 12, 286);
        doc.text(`Page ${i} of ${pageCount}`, 105, 286, { align: 'center' });
        doc.addImage('/images/report-footer.png', 'PNG', 170, 282, 25, 10);
      }
  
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

  const filteredRecords =
    filterMode === 'prescriptions'
      ? records.filter((r) => Array.isArray(r.medications) && r.medications.length > 0)
      : records;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Prescriptions & Clinical Records</h2>
          <p className="text-sm text-gray-600 mt-1">
            Review doctor diagnoses, treatments, and previous medication prescriptions.
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filterMode === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            All Records ({records.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('prescriptions')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filterMode === 'prescriptions' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
            }`}
          >
            Prescriptions ({records.filter((r) => r.medications?.length > 0).length})
          </button>
        </div>
      </div>

      {/* Records List */}
      <div className="bg-white/70 backdrop-blur-xl border border-gray-100 rounded-xl p-6">
        <div className="space-y-4">
          {filteredRecords.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No matching records found.</p>
          ) : (
            filteredRecords.map((record, index) => (
              <motion.div
                key={record._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50/70 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex space-x-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                      <FiFileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{record.type}</h4>
                      <p className="text-sm text-gray-600">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => generatePDF(record)}
                      className="p-2 hover:bg-gray-100 rounded-lg text-blue-600 transition-colors"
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
                      className="mt-4 pl-16 text-gray-600"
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
                                  <p className="font-medium text-gray-800">{med.name}</p>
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
