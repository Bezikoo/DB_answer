// ER-МОДЕЛЬ: Система управління кафе (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const CategorySchema = new Schema({
    name:  { type: String, required: true },
    emoji: String
});

const IngredientSchema = new Schema({
    name:      { type: String, required: true },
    unit:      { type: String, default: 'г' },
    stock_qty: { type: Number, default: 0 },
    cost_per_unit: Number
});

const MenuItemSchema = new Schema({
    name:         { type: String, required: true },
    description:  String,
    price:        { type: Number, required: true },
    category_id:  { type: Types.ObjectId, ref: 'Category' },
    is_available: { type: Boolean, default: true },
    prep_time_min: Number,
    ingredients: [{
        ingredient_id: { type: Types.ObjectId, ref: 'Ingredient' },
        name:          String,
        quantity:      Number
    }]
});

const TableSchema = new Schema({
    table_number: { type: Number, required: true, unique: true },
    seats:        { type: Number, required: true },
    status:       { type: String, enum: ['free','occupied'], default: 'free' }
});

const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    role:       { type: String, enum: ['barista','waiter','cook','manager'] },
    phone:      String,
    hired_at:   Date
});

const OrderItemSchema = new Schema({
    item_id:    { type: Types.ObjectId, ref: 'MenuItem', required: true },
    item_name:  String,
    quantity:   { type: Number, default: 1 },
    unit_price: Number,
    note:       String
}, { _id: false });

const OrderSchema = new Schema({
    table_id:    { type: Types.ObjectId, ref: 'Table' },
    employee_id: { type: Types.ObjectId, ref: 'Employee' },
    type:        { type: String, enum: ['dine_in','takeaway'], default: 'dine_in' },
    items:       [OrderItemSchema],
    total:       Number,
    status:      { type: String, enum: ['open','ready','paid','cancelled'], default: 'open' },
    created_at:  { type: Date, default: Date.now }
});

module.exports = {
    Category:  mongoose.model('Category',  CategorySchema),
    Ingredient: mongoose.model('Ingredient', IngredientSchema),
    MenuItem:  mongoose.model('MenuItem',  MenuItemSchema),
    Table:     mongoose.model('Table',     TableSchema),
    Employee:  mongoose.model('Employee',  EmployeeSchema),
    Order:     mongoose.model('Order',     OrderSchema)
};
