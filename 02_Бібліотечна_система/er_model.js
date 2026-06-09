// ER-МОДЕЛЬ: Бібліотечна система (MongoDB / Mongoose)
// Стратегія: автори вбудовані у книгу (коротко); видачі — окрема колекція

const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

// ── Автор ──────────────────────────────────────────────────────────────────
const AuthorSchema = new Schema({
    first_name:  { type: String, required: true },
    last_name:   { type: String, required: true },
    birth_date:  Date,
    nationality: String
});

// ── Жанр ───────────────────────────────────────────────────────────────────
const GenreSchema = new Schema({
    name: { type: String, required: true, unique: true }
});

// ── Книга ──────────────────────────────────────────────────────────────────
const BookSchema = new Schema({
    title:            { type: String, required: true },
    isbn:             { type: String, unique: true },
    published_year:   Number,
    total_copies:     { type: Number, default: 1 },
    available_copies: { type: Number, default: 1 },
    genre_id:         { type: Types.ObjectId, ref: 'Genre' },
    author_ids:       [{ type: Types.ObjectId, ref: 'Author' }]  // масив референсів
});

// ── Читач ──────────────────────────────────────────────────────────────────
const MemberSchema = new Schema({
    first_name:        { type: String, required: true },
    last_name:         { type: String, required: true },
    email:             { type: String, unique: true },
    phone:             String,
    registered_at:     { type: Date, default: Date.now },
    membership_status: { type: String, enum: ['active','expired','suspended'], default: 'active' }
});

// ── Бібліотекар ────────────────────────────────────────────────────────────
const LibrarianSchema = new Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    email:      { type: String, unique: true },
    hired_at:   Date
});

// ── Видача ─────────────────────────────────────────────────────────────────
const LoanSchema = new Schema({
    book_id:      { type: Types.ObjectId, ref: 'Book',      required: true },
    member_id:    { type: Types.ObjectId, ref: 'Member',    required: true },
    librarian_id: { type: Types.ObjectId, ref: 'Librarian', required: true },
    loan_date:    { type: Date, default: Date.now },
    due_date:     { type: Date, required: true },
    return_date:  Date,
    fine_amount:  { type: Number, default: 0 }
});

// ── Резервація ─────────────────────────────────────────────────────────────
const ReservationSchema = new Schema({
    book_id:     { type: Types.ObjectId, ref: 'Book',   required: true },
    member_id:   { type: Types.ObjectId, ref: 'Member', required: true },
    reserved_at: { type: Date, default: Date.now },
    status:      { type: String, enum: ['active','fulfilled','cancelled'], default: 'active' }
});

module.exports = {
    Author:      mongoose.model('Author',      AuthorSchema),
    Genre:       mongoose.model('Genre',       GenreSchema),
    Book:        mongoose.model('Book',        BookSchema),
    Member:      mongoose.model('Member',      MemberSchema),
    Librarian:   mongoose.model('Librarian',   LibrarianSchema),
    Loan:        mongoose.model('Loan',        LoanSchema),
    Reservation: mongoose.model('Reservation', ReservationSchema)
};

/*
 Зв'язки:
   Author  M --> N  Book         (reference array: book.author_ids[])
   Genre   1 --> N  Book         (reference: book.genre_id)
   Book    1 --> N  Loan         (reference: loan.book_id)
   Member  1 --> N  Loan         (reference: loan.member_id)
   Librarian 1 --> N Loan        (reference: loan.librarian_id)
   Book    1 --> N  Reservation  (reference: reservation.book_id)
   Member  1 --> N  Reservation  (reference: reservation.member_id)
*/
