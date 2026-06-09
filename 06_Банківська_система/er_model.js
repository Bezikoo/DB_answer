// ER-МОДЕЛЬ: Банківська система (MongoDB / Mongoose)
// Стратегія: транзакції — окрема колекція; картки вбудовані в рахунок

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

// ── Відділення ─────────────────────────────────────────────────────────────
const BranchSchema = new Schema({
    name:    { type: String, required: true },
    address: { type: String, required: true },
    phone:   String
});

// ── Працівник ──────────────────────────────────────────────────────────────
const EmployeeSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    position:   String,
    branch_id:  { type: Types.ObjectId, ref: 'Branch' },
    email:      { type: String, unique: true }
});

// ── Клієнт ─────────────────────────────────────────────────────────────────
const CustomerSchema = new Schema({
    first_name:   { type: String, required: true },
    last_name:    { type: String, required: true },
    email:        { type: String, unique: true, required: true },
    phone:        String,
    passport_no:  { type: String, unique: true },
    address:      String,
    registered_at: { type: Date, default: Date.now }
});

// ── Картка (вбудована у рахунок) ───────────────────────────────────────────
const CardSchema = new Schema({
    card_number:  { type: String, required: true },
    card_type:    { type: String, enum: ['debit','credit'] },
    expiry_date:  Date,
    is_active:    { type: Boolean, default: true }
});

// ── Рахунок ────────────────────────────────────────────────────────────────
const AccountSchema = new Schema({
    account_number: { type: String, required: true, unique: true },
    account_type:   { type: String, enum: ['checking','savings','credit'], required: true },
    balance:        { type: Number, default: 0 },
    currency:       { type: String, default: 'UAH' },
    customer_id:    { type: Types.ObjectId, ref: 'Customer', required: true },
    branch_id:      { type: Types.ObjectId, ref: 'Branch' },
    opened_at:      { type: Date, default: Date.now },
    is_active:      { type: Boolean, default: true },
    cards:          [CardSchema]    // вбудовані картки
});

// ── Транзакція ─────────────────────────────────────────────────────────────
const TransactionSchema = new Schema({
    from_account_id: { type: Types.ObjectId, ref: 'Account' },
    to_account_id:   { type: Types.ObjectId, ref: 'Account' },
    type:            { type: String, enum: ['deposit','withdrawal','transfer','payment'], required: true },
    amount:          { type: Number, required: true },
    currency:        { type: String, default: 'UAH' },
    description:     String,
    created_at:      { type: Date, default: Date.now },
    status:          { type: String, enum: ['pending','completed','failed'], default: 'completed' }
});

// ── Кредит ─────────────────────────────────────────────────────────────────
const LoanSchema = new Schema({
    customer_id:    { type: Types.ObjectId, ref: 'Customer', required: true },
    account_id:     { type: Types.ObjectId, ref: 'Account' },
    amount:         { type: Number, required: true },
    interest_rate:  { type: Number, required: true },
    start_date:     { type: Date, required: true },
    end_date:       { type: Date, required: true },
    status:         { type: String, enum: ['active','closed','defaulted'], default: 'active' }
});

module.exports = {
    Branch:      mongoose.model('Branch',      BranchSchema),
    Employee:    mongoose.model('Employee',    EmployeeSchema),
    Customer:    mongoose.model('Customer',    CustomerSchema),
    Account:     mongoose.model('Account',     AccountSchema),
    Transaction: mongoose.model('Transaction', TransactionSchema),
    Loan:        mongoose.model('Loan',        LoanSchema)
};

/*
 Зв'язки:
   Branch    1 --> N  Employee    (reference: employee.branch_id)
   Branch    1 --> N  Account     (reference: account.branch_id)
   Customer  1 --> N  Account     (reference: account.customer_id)
   Account   1 --> N  Card        (embedded: account.cards[])
   Account   1 --> N  Transaction (reference: transaction.from/to_account_id)
   Customer  1 --> N  Loan        (reference: loan.customer_id)
   Account   1 --> N  Loan        (reference: loan.account_id)
*/
