import mongoose from 'mongoose';

const ambulanceBookingSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ambulanceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ambulance',
    required: true
  },
  pickupLocation: {
    address: { type: String, required: true },
    lat: { type: Number, required: false },
    lng: { type: Number, required: false }
  },
  dropLocation: {
    address: { type: String, required: true },
    lat: { type: Number, required: false },
    lng: { type: Number, required: false }
  },
  bookingType: {
    type: String,
    enum: ['urgent', 'scheduled'],
    required: true
  },
  scheduledTime: {
    type: Date,
    required: function() { return this.bookingType === 'scheduled'; }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  patientCondition: String,
  additionalNotes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Add virtual populate for ambulance details
ambulanceBookingSchema.virtual('ambulanceDetails', {
  ref: 'Ambulance',
  localField: 'ambulanceId',
  foreignField: '_id',
  justOne: true
});

const AmbulanceBooking = mongoose.models.AmbulanceBooking || mongoose.model('AmbulanceBooking', ambulanceBookingSchema);
export default AmbulanceBooking;
