import { motion } from 'framer-motion';
import { FiFileText, FiDownload, FiEye } from 'react-icons/fi';

const MedicalRecords = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Medical Records</h2>

      {/* Records List */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="space-y-4">
          {[1, 2, 3].map((_, index) => (
            <motion.div
              key={index}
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
                    <h4 className="font-medium text-gray-800">General Check-up Report</h4>
                    <p className="text-sm text-gray-600 mt-1">Dr. Sarah Wilson</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-sm text-gray-500">Date: {new Date().toLocaleDateString()}</span>
                      <span className="text-sm px-2 py-1 bg-purple-100 text-purple-700 rounded-lg">Lab Report</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors">
                    <FiEye className="h-5 w-5" />
                  </button>
                  <button className="p-2 hover:bg-green-100 rounded-lg text-green-600 transition-colors">
                    <FiDownload className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              {/* Details Section */}
              <div className="mt-4 pl-16">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-gray-700">Diagnosis</h5>
                    <p className="text-gray-600">Regular health check-up</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-700">Prescribed Medications</h5>
                    <p className="text-gray-600">Vitamin D3, Calcium supplements</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MedicalRecords;
