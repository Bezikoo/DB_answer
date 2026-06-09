// ER-МОДЕЛЬ: Система управління проектами будівництва (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const ClientSchema = new Schema({
    name:    { type: String, required: true },
    phone:   String,
    email:   String,
    address: String,
    type:    { type: String, enum: ['individual','company'], default: 'individual' }
});

const WorkerSchema = new Schema({
    first_name:   { type: String, required: true },
    last_name:    { type: String, required: true },
    speciality:   { type: String, required: true },
    phone:        String,
    daily_rate:   Number
});

const SupplierSchema = new Schema({
    name:    { type: String, required: true },
    phone:   String,
    email:   String,
    address: String
});

const MaterialSchema = new Schema({
    name:        { type: String, required: true },
    unit:        { type: String, required: true },
    price_per_unit: Number,
    supplier_id: { type: Types.ObjectId, ref: 'Supplier' }
});

const ProjectSchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    client_id:   { type: Types.ObjectId, ref: 'Client', required: true },
    address:     String,
    start_date:  Date,
    end_date:    Date,
    budget:      Number,
    status:      { type: String, enum: ['planning','in_progress','paused','completed','cancelled'], default: 'planning' },
    manager_id:  { type: Types.ObjectId, ref: 'Worker' },
    worker_ids:  [{ type: Types.ObjectId, ref: 'Worker' }]
});

const TaskSchema = new Schema({
    project_id:  { type: Types.ObjectId, ref: 'Project', required: true },
    title:       { type: String, required: true },
    description: String,
    assigned_to: [{ type: Types.ObjectId, ref: 'Worker' }],
    start_date:  Date,
    end_date:    Date,
    status:      { type: String, enum: ['planned','in_progress','done'], default: 'planned' }
});

const MaterialUsageSchema = new Schema({
    project_id:   { type: Types.ObjectId, ref: 'Project', required: true },
    material_id:  { type: Types.ObjectId, ref: 'Material', required: true },
    quantity:     { type: Number, required: true },
    usage_date:   { type: Date, default: Date.now },
    total_cost:   Number
});

const InspectionSchema = new Schema({
    project_id:   { type: Types.ObjectId, ref: 'Project', required: true },
    inspector:    String,
    date:         { type: Date, required: true },
    result:       { type: String, enum: ['passed','failed','pending'], default: 'pending' },
    notes:        String
});

module.exports = {
    Client:         mongoose.model('Client',         ClientSchema),
    Worker:         mongoose.model('Worker',         WorkerSchema),
    Supplier:       mongoose.model('Supplier',       SupplierSchema),
    Material:       mongoose.model('Material',       MaterialSchema),
    Project:        mongoose.model('Project',        ProjectSchema),
    Task:           mongoose.model('Task',           TaskSchema),
    MaterialUsage:  mongoose.model('MaterialUsage',  MaterialUsageSchema),
    Inspection:     mongoose.model('Inspection',     InspectionSchema)
};
