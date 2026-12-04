import mongoose from 'mongoose';

const extractedParameterSchema = new mongoose.Schema({
  key: { type: String, required: true },
  name: { type: String, required: true },
  value: { type: Number, required: true },
  unit: { type: String, default: '' },
  referenceRange: { type: String, default: '' },
  refMin: { type: Number, default: null },
  refMax: { type: Number, default: null },
  status: {
    type: String,
    enum: ['Low', 'Normal', 'High'],
    default: 'Normal'
  },
  note: { type: String, default: '' }
}, { _id: false });

const insightItemSchema = new mongoose.Schema({
  parameter: String,
  status: String,
  whatItMeasures: String,
  whyItMatters: String,
  questionsForDoctor: [String]
}, { _id: false });

const medicalReportSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  reportType: {
    type: String,
    default: 'Blood Test'
  },
  reportDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['PDF', 'JPG', 'PNG'],
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    default: 0
  },
  storagePath: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Stored', 'Analyzed'],
    default: 'Stored'
  },
  rawText: {
    type: String,
    default: ''
  },
  extractedParameters: {
    type: [extractedParameterSchema],
    default: []
  },
  analysis: {
    analyzedAt: Date,
    summary: String,
    explanations: [String],
    insights: [insightItemSchema],
    disclaimer: String,
    source: String
  }
}, {
  timestamps: true
});

const MedicalReport = mongoose.models.MedicalReport || mongoose.model('MedicalReport', medicalReportSchema);
export default MedicalReport;
