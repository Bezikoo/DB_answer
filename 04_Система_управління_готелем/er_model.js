// ER-МОДЕЛЬ: Система управління готелем (MongoDB / Mongoose)
// Стратегія: послуги бронювання вбудовані; номери — окрема колекція

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

// ── Тип номеру ─────────────────────────────────────────────────────────────
const RoomTypeSchema = new Schema({
    name:         { type: String, required: true },   // single, double, suite...
    description:  String,
    price_per_night: { type: Number, required: true },
    max_guests:   { type: Number, required: true }
});

// ── Номер ──────────────────────────────────────────────────────────────────
const RoomSchema = new Schema({
    room_number:  { type: String, required: true, unique: true },
    floor:        Number,
    room_type_id: { type: Types.ObjectId, ref: 'RoomType', required: true },
    status:       { type: String, enum: ['available','occupied','maintenance'], default: 'available' }
});

// ── Гість ──────────────────────────────────────────────────────────────────
const GuestSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    email:       { type: String, unique: true },
    phone:       String,
    passport_no: { type: String, unique: true },
    nationality: String
});

// ── Працівник ──────────────────────────────────────────────────────────────
const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    position:   { type: String, required: true },
    email:      { type: String, unique: true },
    hired_at:   Date
});

// ── Послуга (вбудована у бронювання) ──────────────────────────────────────
const ServiceLineSchema = new Schema({
    name:     { type: String, required: true },
    price:    { type: Number, required: true },
    quantity: { type: Number, default: 1 },
    date:     Date
}, { _id: false });

// ── Бронювання ─────────────────────────────────────────────────────────────
const ReservationSchema = new Schema({
    guest_id:    { type: Types.ObjectId, ref: 'Guest',    required: true },
    room_id:     { type: Types.ObjectId, ref: 'Room',     required: true },
    employee_id: { type: Types.ObjectId, ref: 'Employee' },
    check_in:    { type: Date, required: true },
    check_out:   { type: Date, required: true },
    status:      { type: String, enum: ['confirmed','checked_in','checked_out','cancelled'], default: 'confirmed' },
    services:    [ServiceLineSchema],    // вбудовані послуги (сніданок, прибирання...)
    total_cost:  Number
});

module.exports = {
    RoomType:    mongoose.model('RoomType',    RoomTypeSchema),
    Room:        mongoose.model('Room',        RoomSchema),
    Guest:       mongoose.model('Guest',       GuestSchema),
    Employee:    mongoose.model('Employee',    EmployeeSchema),
    Reservation: mongoose.model('Reservation', ReservationSchema)
};

/*
 Зв'язки:
   RoomType 1 --> N  Room         (reference: room.room_type_id)
   Guest    1 --> N  Reservation  (reference: reservation.guest_id)
   Room     1 --> N  Reservation  (reference: reservation.room_id)
   Employee 1 --> N  Reservation  (reference: reservation.employee_id)
   Reservation 1 --> N ServiceLine (embedded: reservation.services[])
*/
