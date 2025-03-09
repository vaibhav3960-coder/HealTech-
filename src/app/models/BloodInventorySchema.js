import mongoose from 'mongoose';

const bloodInventorySchema = new mongoose.Schema({
  bloodType: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['available', 'low', 'critical'],
    default: 'available'
  },
  location: {
    type: String,
    required: true,
  },
  donorInfo: {
    name: String,
    age: Number,
    contact: String,
  },
}, {
  timestamps: true
});

// Pre-save middleware to update status based on quantity
bloodInventorySchema.pre('save', function(next) {
  if (this.quantity <= 2) {
    this.status = 'critical';
  } else if (this.quantity <= 5) {
    this.status = 'low';
  } else {
    this.status = 'available';
  }
  next();
});

const BloodInventory = mongoose.models.BloodInventory || mongoose.model('BloodInventory', bloodInventorySchema);
export default BloodInventory;
