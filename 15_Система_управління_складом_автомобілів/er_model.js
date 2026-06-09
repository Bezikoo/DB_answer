// ER-МОДЕЛЬ: Система управління складом автомобілів (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const BrandSchema = new Schema({
    name:    { type: String, required: true, unique: true },
    country: String
});

const CarModelSchema = new Schema({
    name:     { type: String, required: true },
    brand_id: { type: Types.ObjectId, ref: 'Brand', required: true },
    body_type: { type: String, enum: ['sedan','suv','hatchback','coupe','pickup','minivan'] },
    engine_volume: Number,
    fuel_type: { type: String, enum: ['petrol','diesel','electric','hybrid'] }
});

const CarSchema = new Schema({
    vin:        { type: String, required: true, unique: true },
    model_id:   { type: Types.ObjectId, ref: 'CarModel', required: true },
    year:       { type: Number, required: true },
    color:      String,
    mileage:    { type: Number, default: 0 },
    price:      { type: Number, required: true },
    status:     { type: String, enum: ['available','reserved','sold','service'], default: 'available' },
    features:   [String]
});

const CustomerSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    email:       { type: String, unique: true },
    phone:       String,
    passport_no: String,
    address:     String
});

const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    position:   { type: String, enum: ['salesperson','mechanic','manager'] },
    email:      String,
    hired_at:   Date
});

const SaleSchema = new Schema({
    car_id:      { type: Types.ObjectId, ref: 'Car',      required: true },
    customer_id: { type: Types.ObjectId, ref: 'Customer', required: true },
    employee_id: { type: Types.ObjectId, ref: 'Employee' },
    sale_date:   { type: Date, default: Date.now },
    sale_price:  { type: Number, required: true },
    payment_type: { type: String, enum: ['cash','loan','leasing'] }
});

const ServiceRecordSchema = new Schema({
    car_id:      { type: Types.ObjectId, ref: 'Car',      required: true },
    mechanic_id: { type: Types.ObjectId, ref: 'Employee' },
    date:        { type: Date, default: Date.now },
    description: String,
    cost:        Number,
    parts_used: [{
        part_name: String,
        quantity:  Number,
        part_cost: Number
    }]
});

module.exports = {
    Brand:         mongoose.model('Brand',         BrandSchema),
    CarModel:      mongoose.model('CarModel',      CarModelSchema),
    Car:           mongoose.model('Car',           CarSchema),
    Customer:      mongoose.model('Customer',      CustomerSchema),
    Employee:      mongoose.model('Employee',      EmployeeSchema),
    Sale:          mongoose.model('Sale',          SaleSchema),
    ServiceRecord: mongoose.model('ServiceRecord', ServiceRecordSchema)
};
