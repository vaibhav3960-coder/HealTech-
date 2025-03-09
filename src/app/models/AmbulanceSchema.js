import mongoose from 'mongoose';

const ambulanceSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    unique: true
  },
  driverName: {
    type: String,
    required: true
  },
  driverContact: {
    type: String,
    required: true
  },
  licenseNumber: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'on_duty', 'maintenance'],
    default: 'available'
  },
  bookingStatus: {
    type: String,
    enum: ['urgent', 'scheduled', 'none'],
    default: 'none'
  },
  nextScheduledMaintenance: {
    type: Date
  },
  lastMaintenance: {
    type: Date
  },
  vehicleType: {
    type: String,
    enum: ['basic', 'advanced', 'icu'],
    default: 'basic'
  },
  currentBooking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AmbulanceBooking',
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

const Ambulance = mongoose.models.Ambulance || mongoose.model('Ambulance', ambulanceSchema);
export default Ambulance;
