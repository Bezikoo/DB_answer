// ER-МОДЕЛЬ: Мережа соціальних зв'язків (MongoDB / Mongoose)
// Стратегія: коментарі вбудовані у пост; лайки — лічильник + масив; друзі — референси

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

// ── Користувач ─────────────────────────────────────────────────────────────
const UserSchema = new Schema({
    username:    { type: String, required: true, unique: true },
    email:       { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    full_name:   String,
    bio:         String,
    avatar_url:  String,
    created_at:  { type: Date, default: Date.now },
    friend_ids:  [{ type: Types.ObjectId, ref: 'User' }]   // список друзів
});

// ── Коментар (вбудована схема) ─────────────────────────────────────────────
const CommentSchema = new Schema({
    author_id: { type: Types.ObjectId, ref: 'User', required: true },
    text:      { type: String, required: true },
    created_at: { type: Date, default: Date.now }
});

// ── Пост ───────────────────────────────────────────────────────────────────
const PostSchema = new Schema({
    author_id:   { type: Types.ObjectId, ref: 'User', required: true },
    content:     { type: String, required: true },
    media_urls:  [String],
    created_at:  { type: Date, default: Date.now },
    likes_count: { type: Number, default: 0 },
    liked_by:    [{ type: Types.ObjectId, ref: 'User' }],  // хто вподобав
    comments:    [CommentSchema]                             // вбудовані коментарі
});

// ── Повідомлення ───────────────────────────────────────────────────────────
const MessageSchema = new Schema({
    sender_id:   { type: Types.ObjectId, ref: 'User', required: true },
    receiver_id: { type: Types.ObjectId, ref: 'User', required: true },
    text:        { type: String, required: true },
    sent_at:     { type: Date, default: Date.now },
    is_read:     { type: Boolean, default: false }
});

// ── Група ─────────────────────────────────────────────────────────────────
const GroupSchema = new Schema({
    name:        { type: String, required: true },
    description: String,
    created_by:  { type: Types.ObjectId, ref: 'User', required: true },
    created_at:  { type: Date, default: Date.now },
    members: [{
        user_id:  { type: Types.ObjectId, ref: 'User' },
        role:     { type: String, enum: ['admin','member'], default: 'member' },
        joined_at: { type: Date, default: Date.now }
    }]
});

module.exports = {
    User:    mongoose.model('User',    UserSchema),
    Post:    mongoose.model('Post',    PostSchema),
    Message: mongoose.model('Message', MessageSchema),
    Group:   mongoose.model('Group',   GroupSchema)
};

/*
 Зв'язки:
   User    M --> N  User    (self-reference: user.friend_ids[])
   User    1 --> N  Post    (reference: post.author_id)
   User    M --> N  Post    (likes: post.liked_by[])
   Post    1 --> N  Comment (embedded: post.comments[])
   User    1 --> N  Message (reference: message.sender_id / receiver_id)
   User    1 --> N  Group   (reference: group.created_by)
   User    M --> N  Group   (embedded members array: group.members[])
*/
