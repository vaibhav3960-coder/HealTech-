import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema({
  achievements: [{
    _id: false,  // Disable automatic _id for subdocuments
    number: { type: String, default: '' },
    label: { type: String, default: '' },
    isActive: { type: Boolean, default: true }
  }],
  location: new mongoose.Schema({
    _id: false,  // Disable automatic _id for subdocuments
    address: { type: String, default: '123 Healthcare Street, Medical City, MC 12345' },
    phone: { type: String, default: '+1 (555) 123-4567' },
    email: { type: String, default: 'support@hms.com' }
  }),
  hours: new mongoose.Schema({
    _id: false,  // Disable automatic _id for subdocuments
    weekdays: { type: String, default: '8:00 AM - 8:00 PM' },
    saturday: { type: String, default: '9:00 AM - 6:00 PM' },
    sunday: { type: String, default: '10:00 AM - 4:00 PM' }
  }),
  updatedAt: { type: Date, default: Date.now }
}, { minimize: false }); // Prevent removal of empty objects

const Content = mongoose.models?.Content || mongoose.model('Content', contentSchema);
export default Content;
