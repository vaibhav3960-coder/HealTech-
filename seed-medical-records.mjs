import mongoose from 'mongoose';

const uri = 'mongodb+srv://vedansh:Vedansh%40sharma%402005@cluster0.hs3qth9.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

async function run() {
  await mongoose.connect(uri);

  const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
    fullName: String,
    email: String,
    role: String
  }));

  const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', new mongoose.Schema({
    name: String,
    quantity: Number,
    price: Number,
    category: String
  }));

  const MedicalRecord = mongoose.models.MedicalRecord || mongoose.model('MedicalRecord', new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: String,
    date: Date,
    diagnosis: String,
    treatment: String,
    medications: [{
      medicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
      name: String,
      dosage: String,
      duration: String,
      quantity: Number,
      unit: String,
      price: Number
    }],
    doctorNotes: String
  }));

  // Find or create dummy inventory item
  let medItem = await Inventory.findOne({ category: 'Medicine' });
  if (!medItem) {
    medItem = await Inventory.create({
      name: 'Paracetamol 500mg',
      quantity: 100,
      price: 5,
      category: 'Medicine'
    });
  }

  // Find all patients
  const patients = await User.find({ role: 'patient' });
  console.log(`Found ${patients.length} patients in DB.`);

  for (const patient of patients) {
    // Check if this patient already has a medical record
    const recordExists = await MedicalRecord.findOne({ patientId: patient._id });
    if (!recordExists) {
      await MedicalRecord.create({
        patientId: patient._id,
        type: 'General Checkup',
        date: new Date(),
        diagnosis: 'Mild seasonal influenza and exhaustion.',
        treatment: 'Sufficient bed rest, hydration, and vitamin supplements.',
        medications: [{
          medicationId: medItem._id,
          name: medItem.name,
          dosage: '1 tablet',
          duration: '5 days',
          quantity: 10,
          unit: 'Tablets',
          price: medItem.price
        }],
        doctorNotes: 'Patient advised to take plenty of fluids and rest for 3 days. Return if fever persists beyond 5 days.'
      });
      console.log(`Created sample medical record for patient: ${patient.fullName} (${patient.email})`);
    } else {
      console.log(`Patient already has record: ${patient.fullName} (${patient.email})`);
    }
  }

  await mongoose.disconnect();
}

run().catch(console.error);
