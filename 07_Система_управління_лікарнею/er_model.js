// ER-МОДЕЛЬ: Система управління лікарняним закладом (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const DepartmentSchema = new Schema({
    name:     { type: String, required: true },
    location: String,
    phone:    String
});

const DoctorSchema = new Schema({
    first_name:     { type: String, required: true },
    last_name:      { type: String, required: true },
    specialization: { type: String, required: true },
    email:          { type: String, unique: true },
    phone:          String,
    department_id:  { type: Types.ObjectId, ref: 'Department' },
    schedule: [{
        day:  String,
        from: String,
        to:   String
    }]
});

const NurseSchema = new Schema({
    first_name:    { type: String, required: true },
    last_name:     { type: String, required: true },
    department_id: { type: Types.ObjectId, ref: 'Department' },
    email:         String
});

const RoomSchema = new Schema({
    room_number:   { type: String, required: true, unique: true },
    department_id: { type: Types.ObjectId, ref: 'Department' },
    capacity:      { type: Number, default: 1 },
    room_type:     { type: String, enum: ['ward','icu','operating','private'] }
});

const PatientSchema = new Schema({
    first_name:    { type: String, required: true },
    last_name:     { type: String, required: true },
    birth_date:    { type: Date, required: true },
    gender:        { type: String, enum: ['male','female','other'] },
    phone:         String,
    email:         String,
    address:       String,
    blood_type:    String,
    allergies:     [String],
    registered_at: { type: Date, default: Date.now }
});

const AppointmentSchema = new Schema({
    patient_id: { type: Types.ObjectId, ref: 'Patient', required: true },
    doctor_id:  { type: Types.ObjectId, ref: 'Doctor',  required: true },
    date_time:  { type: Date, required: true },
    reason:     String,
    status:     { type: String, enum: ['scheduled','completed','cancelled'], default: 'scheduled' },
    notes:      String
});

const PrescriptionSchema = new Schema({
    patient_id:     { type: Types.ObjectId, ref: 'Patient', required: true },
    doctor_id:      { type: Types.ObjectId, ref: 'Doctor',  required: true },
    appointment_id: { type: Types.ObjectId, ref: 'Appointment' },
    issued_at:      { type: Date, default: Date.now },
    medications: [{
        name:      { type: String, required: true },
        dosage:    String,
        frequency: String,
        duration:  String
    }]
});

const HospitalizationSchema = new Schema({
    patient_id:    { type: Types.ObjectId, ref: 'Patient', required: true },
    room_id:       { type: Types.ObjectId, ref: 'Room',    required: true },
    doctor_id:     { type: Types.ObjectId, ref: 'Doctor',  required: true },
    admitted_at:   { type: Date, default: Date.now },
    discharged_at: Date,
    diagnosis:     String
});

module.exports = {
    Department:      mongoose.model('Department',      DepartmentSchema),
    Doctor:          mongoose.model('Doctor',          DoctorSchema),
    Nurse:           mongoose.model('Nurse',           NurseSchema),
    Room:            mongoose.model('Room',            RoomSchema),
    Patient:         mongoose.model('Patient',         PatientSchema),
    Appointment:     mongoose.model('Appointment',     AppointmentSchema),
    Prescription:    mongoose.model('Prescription',    PrescriptionSchema),
    Hospitalization: mongoose.model('Hospitalization', HospitalizationSchema)
};
