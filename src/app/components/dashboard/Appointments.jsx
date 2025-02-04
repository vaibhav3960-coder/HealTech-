import { motion } from 'framer-motion';
import { FiCalendar, FiClock, FiUser } from 'react-icons/fi';

const Appointments = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Appointments</h2>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <FiCalendar className="h-5 w-5" />
          <span>Book Appointment</span>
        </motion.button>
      </div>

      {/* Appointments Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex space-x-4 mb-6">
          <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium">Upcoming</button>
          <button className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">Past</button>
          <button className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">Cancelled</button>
        </div>

        {/* Appointment List */}
        <div className="space-y-4">
          {[1, 2, 3].map((_, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-4 hover:bg-blue-50/50 rounded-xl border border-gray-100"
            >
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                  <FiUser className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-800">Dr. Sarah Wilson</h4>
                  <p className="text-sm text-gray-600">General Physician</p>
                  <div className="flex items-center space-x-3 mt-1">
                    <div className="flex items-center text-sm text-gray-500">
                      <FiCalendar className="h-4 w-4 mr-1" />
                      <span>Tomorrow</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <FiClock className="h-4 w-4 mr-1" />
                      <span>10:00 AM</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3">
                <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                  Reschedule
                </button>
                <button className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                  Cancel
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Appointments;
