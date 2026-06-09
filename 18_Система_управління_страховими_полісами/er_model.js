// ER-МОДЕЛЬ: Система управління страховими полісами (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const PolicyTypeSchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    category:    { type: String, enum: ['life','health','auto','property','travel'] }
});

const AgentSchema = new Schema({
    first_name:   { type: String, required: true },
    last_name:    { type: String, required: true },
    email:        { type: String, unique: true, required: true },
    phone:        String,
    license_no:   String,
    hired_at:     Date,
    commission_pct: { type: Number, default: 5 }
});

const CustomerSchema = new Schema({
    first_name:   { type: String, required: true },
    last_name:    { type: String, required: true },
    email:        { type: String, unique: true, required: true },
    phone:        String,
    birth_date:   Date,
    address:      String,
    passport_no:  String,
    registered_at: { type: Date, default: Date.now }
});

const PolicySchema = new Schema({
    policy_number:  { type: String, required: true, unique: true },
    customer_id:    { type: Types.ObjectId, ref: 'Customer',   required: true },
    agent_id:       { type: Types.ObjectId, ref: 'Agent',      required: true },
    policy_type_id: { type: Types.ObjectId, ref: 'PolicyType', required: true },
    start_date:     { type: Date, required: true },
    end_date:       { type: Date, required: true },
    premium_amount: { type: Number, required: true },
    coverage_amount: { type: Number, required: true },
    status:         { type: String, enum: ['active','expired','cancelled','suspended'], default: 'active' },
    coverages: [{
        name:   String,
        amount: Number
    }]
});

const PaymentSchema = new Schema({
    policy_id:    { type: Types.ObjectId, ref: 'Policy',   required: true },
    amount:       { type: Number, required: true },
    paid_at:      { type: Date, default: Date.now },
    method:       { type: String, enum: ['cash','card','bank_transfer'] },
    period:       String    // напр. "2024-01"
});

const ClaimSchema = new Schema({
    policy_id:    { type: Types.ObjectId, ref: 'Policy',   required: true },
    customer_id:  { type: Types.ObjectId, ref: 'Customer', required: true },
    claim_date:   { type: Date, default: Date.now },
    incident_date: { type: Date, required: true },
    description:  { type: String, required: true },
    amount_claimed: { type: Number, required: true },
    amount_approved: Number,
    status:       { type: String, enum: ['submitted','under_review','approved','rejected','paid'], default: 'submitted' },
    documents:    [String],
    resolved_at:  Date
});

module.exports = {
    PolicyType: mongoose.model('PolicyType', PolicyTypeSchema),
    Agent:      mongoose.model('Agent',      AgentSchema),
    Customer:   mongoose.model('Customer',   CustomerSchema),
    Policy:     mongoose.model('Policy',     PolicySchema),
    Payment:    mongoose.model('Payment',    PaymentSchema),
    Claim:      mongoose.model('Claim',      ClaimSchema)
};
