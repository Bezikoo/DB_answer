// ER-МОДЕЛЬ: Система управління проектами розробки ПЗ (MongoDB / Mongoose)

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const UserSchema = new Schema({
    username:   { type: String, required: true, unique: true },
    email:      { type: String, required: true, unique: true },
    full_name:  String,
    role:       { type: String, enum: ['developer','tester','manager','devops'], default: 'developer' },
    skills:     [String],
    joined_at:  { type: Date, default: Date.now }
});

const ProjectSchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    status:      { type: String, enum: ['planning','active','on_hold','completed','cancelled'], default: 'planning' },
    owner_id:    { type: Types.ObjectId, ref: 'User', required: true },
    member_ids:  [{ type: Types.ObjectId, ref: 'User' }],
    start_date:  Date,
    end_date:    Date,
    repository_url: String,
    tech_stack:  [String]
});

const SprintSchema = new Schema({
    project_id:  { type: Types.ObjectId, ref: 'Project', required: true },
    name:        { type: String, required: true },
    goal:        String,
    start_date:  { type: Date, required: true },
    end_date:    { type: Date, required: true },
    status:      { type: String, enum: ['planned','active','completed'], default: 'planned' }
});

const TaskSchema = new Schema({
    project_id:  { type: Types.ObjectId, ref: 'Project', required: true },
    sprint_id:   { type: Types.ObjectId, ref: 'Sprint' },
    title:       { type: String, required: true },
    description: String,
    type:        { type: String, enum: ['feature','bug','task','story'], default: 'task' },
    status:      { type: String, enum: ['backlog','todo','in_progress','review','done'], default: 'backlog' },
    priority:    { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
    assignee_id: { type: Types.ObjectId, ref: 'User' },
    reporter_id: { type: Types.ObjectId, ref: 'User' },
    story_points: Number,
    created_at:  { type: Date, default: Date.now },
    comments: [{
        author_id: { type: Types.ObjectId, ref: 'User' },
        text:      String,
        created_at: { type: Date, default: Date.now }
    }]
});

const BugSchema = new Schema({
    task_id:     { type: Types.ObjectId, ref: 'Task' },
    project_id:  { type: Types.ObjectId, ref: 'Project', required: true },
    title:       { type: String, required: true },
    description: String,
    severity:    { type: String, enum: ['minor','major','critical','blocker'] },
    status:      { type: String, enum: ['open','in_progress','resolved','closed'], default: 'open' },
    reported_by: { type: Types.ObjectId, ref: 'User' },
    assigned_to: { type: Types.ObjectId, ref: 'User' },
    created_at:  { type: Date, default: Date.now }
});

module.exports = {
    User:    mongoose.model('User',    UserSchema),
    Project: mongoose.model('Project', ProjectSchema),
    Sprint:  mongoose.model('Sprint',  SprintSchema),
    Task:    mongoose.model('Task',    TaskSchema),
    Bug:     mongoose.model('Bug',     BugSchema)
};
