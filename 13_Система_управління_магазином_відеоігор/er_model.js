// ER-МОДЕЛЬ: Система управління магазину відеоігор (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const PlatformSchema = new Schema({
    name:         { type: String, required: true, unique: true },
    manufacturer: String
});

const GenreSchema = new Schema({
    name: { type: String, required: true, unique: true }
});

const PublisherSchema = new Schema({
    name:    { type: String, required: true },
    country: String,
    website: String
});

const GameSchema = new Schema({
    title:        { type: String, required: true },
    description:  String,
    release_date: Date,
    age_rating:   { type: String, enum: ['3+','7+','12+','16+','18+'] },
    price:        { type: Number, required: true },
    stock_qty:    { type: Number, default: 0 },
    publisher_id: { type: Types.ObjectId, ref: 'Publisher' },
    platform_ids: [{ type: Types.ObjectId, ref: 'Platform' }],
    genre_ids:    [{ type: Types.ObjectId, ref: 'Genre' }],
    is_digital:   { type: Boolean, default: false }
});

const CustomerSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    email:       { type: String, unique: true, required: true },
    phone:       String,
    birth_date:  Date,
    wishlist:    [{ type: Types.ObjectId, ref: 'Game' }]
});

const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    position:   String,
    hired_at:   Date
});

const OrderItemSchema = new Schema({
    game_id:    { type: Types.ObjectId, ref: 'Game', required: true },
    game_title: String,
    quantity:   { type: Number, required: true },
    unit_price: { type: Number, required: true }
}, { _id: false });

const OrderSchema = new Schema({
    customer_id:  { type: Types.ObjectId, ref: 'Customer', required: true },
    employee_id:  { type: Types.ObjectId, ref: 'Employee' },
    order_date:   { type: Date, default: Date.now },
    status:       { type: String, enum: ['pending','paid','shipped','delivered','cancelled'], default: 'pending' },
    items:        [OrderItemSchema],
    total_amount: Number
});

module.exports = {
    Platform:  mongoose.model('Platform',  PlatformSchema),
    Genre:     mongoose.model('Genre',     GenreSchema),
    Publisher: mongoose.model('Publisher', PublisherSchema),
    Game:      mongoose.model('Game',      GameSchema),
    Customer:  mongoose.model('Customer',  CustomerSchema),
    Employee:  mongoose.model('Employee',  EmployeeSchema),
    Order:     mongoose.model('Order',     OrderSchema)
};
