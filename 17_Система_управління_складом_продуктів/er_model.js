// ER-МОДЕЛЬ: Система управління складом продуктів харчування (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const CategorySchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    parent_id:   { type: Types.ObjectId, ref: 'Category', default: null }
});

const SupplierSchema = new Schema({
    name:           { type: String, required: true },
    phone:          String,
    email:          String,
    address:        String,
    contact_person: String,
    license_no:     String   // ліцензія харчового постачальника
});

const ProductSchema = new Schema({
    name:            { type: String, required: true },
    sku:             { type: String, unique: true, required: true },
    category_id:     { type: Types.ObjectId, ref: 'Category' },
    supplier_id:     { type: Types.ObjectId, ref: 'Supplier' },
    unit:            { type: String, default: 'кг' },
    price_per_unit:  Number,
    storage_temp_c:  Number,    // температура зберігання
    shelf_life_days: Number     // термін придатності в днях
});

const WarehouseSchema = new Schema({
    name:         { type: String, required: true },
    address:      String,
    temp_zone:    { type: String, enum: ['ambient','chilled','frozen'] },
    capacity_kg:  Number
});

const InventorySchema = new Schema({
    warehouse_id:  { type: Types.ObjectId, ref: 'Warehouse', required: true },
    product_id:    { type: Types.ObjectId, ref: 'Product',   required: true },
    quantity:      { type: Number, required: true, default: 0 },
    expiry_date:   Date,
    batch_no:      String,
    received_at:   { type: Date, default: Date.now },
    min_threshold: { type: Number, default: 0 }
});
InventorySchema.index({ warehouse_id: 1, product_id: 1 });

const SupplyOrderSchema = new Schema({
    supplier_id:  { type: Types.ObjectId, ref: 'Supplier',  required: true },
    warehouse_id: { type: Types.ObjectId, ref: 'Warehouse', required: true },
    order_date:   { type: Date, default: Date.now },
    status:       { type: String, enum: ['pending','delivered','cancelled'], default: 'pending' },
    items: [{
        product_id:   { type: Types.ObjectId, ref: 'Product' },
        product_name: String,
        quantity:     Number,
        unit_price:   Number
    }]
});

const ExpiryAlertSchema = new Schema({
    product_id:   { type: Types.ObjectId, ref: 'Product',   required: true },
    warehouse_id: { type: Types.ObjectId, ref: 'Warehouse', required: true },
    expiry_date:  { type: Date, required: true },
    quantity:     Number,
    alert_sent:   { type: Boolean, default: false },
    created_at:   { type: Date, default: Date.now }
});

module.exports = {
    Category:     mongoose.model('Category',     CategorySchema),
    Supplier:     mongoose.model('Supplier',     SupplierSchema),
    Product:      mongoose.model('Product',      ProductSchema),
    Warehouse:    mongoose.model('Warehouse',    WarehouseSchema),
    Inventory:    mongoose.model('Inventory',    InventorySchema),
    SupplyOrder:  mongoose.model('SupplyOrder',  SupplyOrderSchema),
    ExpiryAlert:  mongoose.model('ExpiryAlert',  ExpiryAlertSchema)
};
