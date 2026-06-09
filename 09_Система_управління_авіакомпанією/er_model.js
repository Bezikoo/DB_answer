// ER-МОДЕЛЬ: Система управління авіакомпанією (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const AirportSchema = new Schema({
    iata_code: { type: String, required: true, unique: true },
    name:      { type: String, required: true },
    city:      { type: String, required: true },
    country:   { type: String, required: true }
});

const AirplaneSchema = new Schema({
    tail_number:  { type: String, required: true, unique: true },
    model:        { type: String, required: true },
    total_seats:  { type: Number, required: true },
    manufacturer: String,
    year:         Number
});

const CrewMemberSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    role:       { type: String, enum: ['pilot','co_pilot','flight_attendant','engineer'] },
    license_no: String,
    email:      { type: String, unique: true }
});

const FlightSchema = new Schema({
    flight_number:  { type: String, required: true },
    airplane_id:    { type: Types.ObjectId, ref: 'Airplane',  required: true },
    origin_id:      { type: Types.ObjectId, ref: 'Airport',   required: true },
    destination_id: { type: Types.ObjectId, ref: 'Airport',   required: true },
    departure_time: { type: Date, required: true },
    arrival_time:   { type: Date, required: true },
    status:         { type: String, enum: ['scheduled','boarding','departed','arrived','cancelled'], default: 'scheduled' },
    crew_ids:       [{ type: Types.ObjectId, ref: 'CrewMember' }]
});

const PassengerSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    email:       { type: String, unique: true },
    phone:       String,
    passport_no: { type: String, unique: true },
    nationality: String
});

const TicketSchema = new Schema({
    passenger_id:  { type: Types.ObjectId, ref: 'Passenger', required: true },
    flight_id:     { type: Types.ObjectId, ref: 'Flight',    required: true },
    seat_number:   String,
    class:         { type: String, enum: ['economy','business','first'], default: 'economy' },
    price:         { type: Number, required: true },
    booked_at:     { type: Date, default: Date.now },
    status:        { type: String, enum: ['booked','checked_in','boarded','cancelled'], default: 'booked' },
    baggage: [{
        weight_kg: Number,
        type:      { type: String, enum: ['carry_on','checked'] }
    }]
});

module.exports = {
    Airport:     mongoose.model('Airport',     AirportSchema),
    Airplane:    mongoose.model('Airplane',    AirplaneSchema),
    CrewMember:  mongoose.model('CrewMember',  CrewMemberSchema),
    Flight:      mongoose.model('Flight',      FlightSchema),
    Passenger:   mongoose.model('Passenger',   PassengerSchema),
    Ticket:      mongoose.model('Ticket',      TicketSchema)
};
