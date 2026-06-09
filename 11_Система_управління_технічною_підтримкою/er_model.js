// ER-МОДЕЛЬ: Система управління технічною підтримкою (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const CategorySchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    parent_id:   { type: Types.ObjectId, ref: 'Category', default: null }
});

const CustomerSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    email:       { type: String, required: true, unique: true },
    phone:       String,
    company:     String,
    created_at:  { type: Date, default: Date.now }
});

const AgentSchema = new Schema({
    first_name:   { type: String, required: true },
    last_name:    { type: String, required: true },
    email:        { type: String, required: true, unique: true },
    department:   String,
    skills:       [String],
    is_available: { type: Boolean, default: true }
});

const TicketSchema = new Schema({
    title:        { type: String, required: true },
    description:  { type: String, required: true },
    customer_id:  { type: Types.ObjectId, ref: 'Customer', required: true },
    agent_id:     { type: Types.ObjectId, ref: 'Agent' },
    category_id:  { type: Types.ObjectId, ref: 'Category' },
    priority:     { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
    status:       { type: String, enum: ['open','in_progress','pending','resolved','closed'], default: 'open' },
    created_at:   { type: Date, default: Date.now },
    resolved_at:  Date,
    comments: [{
        author_id:    Types.ObjectId,
        author_type:  { type: String, enum: ['customer','agent'] },
        text:         String,
        created_at:   { type: Date, default: Date.now }
    }],
    attachments:  [String],
    rating:       { type: Number, min: 1, max: 5 }
});

const SolutionSchema = new Schema({
    title:       { type: String, required: true },
    description: { type: String, required: true },
    category_id: { type: Types.ObjectId, ref: 'Category' },
    created_by:  { type: Types.ObjectId, ref: 'Agent' },
    created_at:  { type: Date, default: Date.now },
    tags:        [String]
});

module.exports = {
    Category: mongoose.model('Category', CategorySchema),
    Customer: mongoose.model('Customer', CustomerSchema),
    Agent:    mongoose.model('Agent',    AgentSchema),
    Ticket:   mongoose.model('Ticket',   TicketSchema),
    Solution: mongoose.model('Solution', SolutionSchema)
};
