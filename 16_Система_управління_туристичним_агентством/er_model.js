// ER-МОДЕЛЬ: Система управління туристичного агентства (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const DestinationSchema = new Schema({
    country:     { type: String, required: true },
    city:        { type: String, required: true },
    description: String,
    climate:     String,
    best_months: [String]
});

const HotelSchema = new Schema({
    name:           { type: String, required: true },
    destination_id: { type: Types.ObjectId, ref: 'Destination', required: true },
    stars:          { type: Number, min: 1, max: 5 },
    address:        String,
    amenities:      [String],
    price_per_night: Number
});

const TourSchema = new Schema({
    name:           { type: String, required: true },
    description:    String,
    destination_id: { type: Types.ObjectId, ref: 'Destination', required: true },
    hotel_id:       { type: Types.ObjectId, ref: 'Hotel' },
    duration_days:  { type: Number, required: true },
    price:          { type: Number, required: true },
    departure_date: { type: Date, required: true },
    return_date:    { type: Date, required: true },
    max_tourists:   Number,
    includes:       [String],
    transport_type: { type: String, enum: ['plane','bus','train','ship'] }
});

const GuideSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    languages:   [String],
    phone:       String,
    email:       String,
    experience_years: Number
});

const CustomerSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    email:       { type: String, unique: true, required: true },
    phone:       String,
    passport_no: String,
    birth_date:  Date
});

const BookingSchema = new Schema({
    customer_id:  { type: Types.ObjectId, ref: 'Customer', required: true },
    tour_id:      { type: Types.ObjectId, ref: 'Tour',     required: true },
    guide_id:     { type: Types.ObjectId, ref: 'Guide' },
    booked_at:    { type: Date, default: Date.now },
    tourists_count: { type: Number, default: 1 },
    total_price:  Number,
    status:       { type: String, enum: ['pending','confirmed','paid','cancelled'], default: 'pending' },
    payments: [{
        amount:     Number,
        paid_at:    Date,
        method:     { type: String, enum: ['cash','card','bank_transfer'] }
    }]
});

module.exports = {
    Destination: mongoose.model('Destination', DestinationSchema),
    Hotel:       mongoose.model('Hotel',       HotelSchema),
    Tour:        mongoose.model('Tour',        TourSchema),
    Guide:       mongoose.model('Guide',       GuideSchema),
    Customer:    mongoose.model('Customer',    CustomerSchema),
    Booking:     mongoose.model('Booking',     BookingSchema)
};
