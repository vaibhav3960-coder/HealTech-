import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  diagnosis: String,
  treatment: String,
  medications: [{
    name: String,
    dosage: String,
    duration: String,
    unit: String,
    quantity: Number  // Add quantity field
  }],
  attachments: [{
    name: String,
    url: String,
    type: String
  }],
  doctorNotes: String,
  labResults: [{
    testName: String,
    result: String,
    normalRange: String,
    date: Date
  }]
}, {
  timestamps: true
});

const MedicalRecord = mongoose.models.MedicalRecord || mongoose.model('MedicalRecord', medicalRecordSchema);
export default MedicalRecord;
