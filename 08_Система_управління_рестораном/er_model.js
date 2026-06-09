// ER-МОДЕЛЬ: Система управління рестораном (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const CategorySchema = new Schema({
    name: { type: String, required: true }
});

const IngredientSchema = new Schema({
    name:     { type: String, required: true },
    unit:     { type: String, default: 'г' },
    stock_qty: { type: Number, default: 0 }
});

const MenuItemSchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    price:       { type: Number, required: true },
    category_id: { type: Types.ObjectId, ref: 'Category' },
    is_available: { type: Boolean, default: true },
    ingredients: [{
        ingredient_id: { type: Types.ObjectId, ref: 'Ingredient' },
        quantity:      Number
    }]
});

const TableSchema = new Schema({
    table_number: { type: Number, required: true, unique: true },
    capacity:     { type: Number, required: true },
    status:       { type: String, enum: ['free','occupied','reserved'], default: 'free' }
});

const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    role:       { type: String, enum: ['waiter','chef','manager','cashier'] },
    phone:      String,
    hired_at:   Date
});

const OrderItemSchema = new Schema({
    menu_item_id:   { type: Types.ObjectId, ref: 'MenuItem', required: true },
    item_name:      String,
    quantity:       { type: Number, required: true },
    unit_price:     { type: Number, required: true },
    special_notes:  String
}, { _id: false });

const OrderSchema = new Schema({
    table_id:    { type: Types.ObjectId, ref: 'Table',    required: true },
    waiter_id:   { type: Types.ObjectId, ref: 'Employee', required: true },
    created_at:  { type: Date, default: Date.now },
    status:      { type: String, enum: ['open','preparing','served','paid','cancelled'], default: 'open' },
    items:       [OrderItemSchema],
    total_amount: Number
});

const ReservationSchema = new Schema({
    guest_name:  { type: String, required: true },
    phone:       String,
    table_id:    { type: Types.ObjectId, ref: 'Table' },
    date_time:   { type: Date, required: true },
    guests_count: Number,
    status:      { type: String, enum: ['confirmed','cancelled','completed'], default: 'confirmed' }
});

module.exports = {
    Category:    mongoose.model('Category',    CategorySchema),
    Ingredient:  mongoose.model('Ingredient',  IngredientSchema),
    MenuItem:    mongoose.model('MenuItem',    MenuItemSchema),
    Table:       mongoose.model('Table',       TableSchema),
    Employee:    mongoose.model('Employee',    EmployeeSchema),
    Order:       mongoose.model('Order',       OrderSchema),
    Reservation: mongoose.model('Reservation', ReservationSchema)
};
