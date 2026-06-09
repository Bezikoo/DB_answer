// ER-МОДЕЛЬ: Система управління складом (MongoDB / Mongoose)
// Стратегія: позиції замовлення вбудовані; залишки — окрема колекція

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
    address: String,
    contact_person: String
});

// ── Товар ──────────────────────────────────────────────────────────────────
const ProductSchema = new Schema({
    sku:         { type: String, required: true, unique: true },
    name:        { type: String, required: true },
    description: String,
    unit:        { type: String, default: 'шт' },   // шт, кг, л...
    category_id: { type: Types.ObjectId, ref: 'Category' },
    supplier_id: { type: Types.ObjectId, ref: 'Supplier' }
});

// ── Склад ──────────────────────────────────────────────────────────────────
const WarehouseSchema = new Schema({
    name:     { type: String, required: true },
    address:  String,
    capacity: Number
});

// ── Залишки на складі ──────────────────────────────────────────────────────
const InventorySchema = new Schema({
    warehouse_id: { type: Types.ObjectId, ref: 'Warehouse', required: true },
    product_id:   { type: Types.ObjectId, ref: 'Product',   required: true },
    quantity:     { type: Number, required: true, default: 0 },
    min_quantity: { type: Number, default: 0 },       // поріг для сповіщення
    updated_at:   { type: Date, default: Date.now }
});
InventorySchema.index({ warehouse_id: 1, product_id: 1 }, { unique: true });

// ── Рядок замовлення (вбудована) ───────────────────────────────────────────
const OrderItemSchema = new Schema({
    product_id:   { type: Types.ObjectId, ref: 'Product', required: true },
    product_name: String,
    quantity:     { type: Number, required: true },
    unit_price:   Number
}, { _id: false });

// ── Замовлення ─────────────────────────────────────────────────────────────
const OrderSchema = new Schema({
    order_type:   { type: String, enum: ['incoming','outgoing'], required: true },
    supplier_id:  { type: Types.ObjectId, ref: 'Supplier' },   // для incoming
    warehouse_id: { type: Types.ObjectId, ref: 'Warehouse', required: true },
    order_date:   { type: Date, default: Date.now },
    status:       { type: String, enum: ['pending','approved','completed','cancelled'], default: 'pending' },
    items:        [OrderItemSchema]
});

module.exports = {
    Category:  mongoose.model('Category',  CategorySchema),
    Supplier:  mongoose.model('Supplier',  SupplierSchema),
    Product:   mongoose.model('Product',   ProductSchema),
    Warehouse: mongoose.model('Warehouse', WarehouseSchema),
    Inventory: mongoose.model('Inventory', InventorySchema),
    Order:     mongoose.model('Order',     OrderSchema)
};

/*
 Зв'язки:
   Category  1 --> N  Product    (reference: product.category_id)
   Supplier  1 --> N  Product    (reference: product.supplier_id)
   Category  1 --> N  Category   (self-reference: parent_id)
   Warehouse 1 --> N  Inventory  (reference: inventory.warehouse_id)
   Product   1 --> N  Inventory  (reference: inventory.product_id)
   Warehouse 1 --> N  Order      (reference: order.warehouse_id)
   Supplier  1 --> N  Order      (reference: order.supplier_id)
   Order     1 --> N  OrderItem  (embedded: order.items[])
*/
