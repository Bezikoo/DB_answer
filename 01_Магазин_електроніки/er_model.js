// ER-МОДЕЛЬ: Магазин електроніки (MongoDB / Mongoose)
// Стратегія: категорії та постачальники — референси; товари у кошику — вбудовані

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

// ── Категорія ──────────────────────────────────────────────────────────────
const CategorySchema = new Schema({
    name:      { type: String, required: true },
    parent_id: { type: Types.ObjectId, ref: 'Category', default: null }
});

// ── Постачальник ───────────────────────────────────────────────────────────
const SupplierSchema = new Schema({
    name:    { type: String, required: true },
    phone:   String,
    email:   String,
    address: String
});

// ── Продукт ────────────────────────────────────────────────────────────────
const ProductSchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    price:       { type: Number, required: true },
    stock_qty:   { type: Number, default: 0 },
    category_id: { type: Types.ObjectId, ref: 'Category', required: true },
    supplier_id: { type: Types.ObjectId, ref: 'Supplier', required: true },
    specs:       { type: Map, of: String }   // довільні технічні характеристики
});

// ── Клієнт ─────────────────────────────────────────────────────────────────
const CustomerSchema = new Schema({
    first_name:    { type: String, required: true },
    last_name:     { type: String, required: true },
    email:         { type: String, unique: true, required: true },
    phone:         String,
    address:       String,
    registered_at: { type: Date, default: Date.now }
});

// ── Працівник ──────────────────────────────────────────────────────────────
const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    position:   String,
    email:      { type: String, unique: true },
    hired_at:   Date
});

// ── Замовлення (рядки вбудовані) ───────────────────────────────────────────
const OrderItemSchema = new Schema({
    product_id:  { type: Types.ObjectId, ref: 'Product', required: true },
    product_name: String,       // денормалізація — зберігаємо назву на момент замовлення
    quantity:    { type: Number, required: true },
    unit_price:  { type: Number, required: true }
}, { _id: false });

const OrderSchema = new Schema({
    customer_id:  { type: Types.ObjectId, ref: 'Customer', required: true },
    employee_id:  { type: Types.ObjectId, ref: 'Employee' },
    order_date:   { type: Date, default: Date.now },
    status:       { type: String, enum: ['pending','confirmed','shipped','delivered','cancelled'], default: 'pending' },
    items:        [OrderItemSchema],                 // вбудований масив рядків
    total_amount: Number
});

module.exports = {
    Category: mongoose.model('Category', CategorySchema),
    Supplier:  mongoose.model('Supplier',  SupplierSchema),
    Product:   mongoose.model('Product',   ProductSchema),
    Customer:  mongoose.model('Customer',  CustomerSchema),
    Employee:  mongoose.model('Employee',  EmployeeSchema),
    Order:     mongoose.model('Order',     OrderSchema)
};

/*
 Зв'язки:
   Category  1 --> N  Product       (reference: product.category_id)
   Supplier  1 --> N  Product       (reference: product.supplier_id)
   Category  1 --> N  Category      (self-reference: parent_id)
   Customer  1 --> N  Order         (reference: order.customer_id)
   Employee  1 --> N  Order         (reference: order.employee_id)
   Order     1 --> N  OrderItem     (embedded array: order.items[])
*/
