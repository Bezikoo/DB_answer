# Запити та дані: Бібліотечна система

## 1. Заповнення даними

```js
// Жанри
db.genres.insertMany([
  { _id: ObjectId("gen000000000000000000001"), name: "Фантастика" },
  { _id: ObjectId("gen000000000000000000002"), name: "Детектив" },
  { _id: ObjectId("gen000000000000000000003"), name: "Класика" }
]);

// Автори
db.authors.insertMany([
  { _id: ObjectId("aut000000000000000000001"), first_name: "Іван",    last_name: "Франко",   birth_date: new Date("1856-08-27"), nationality: "Українська" },
  { _id: ObjectId("aut000000000000000000002"), first_name: "Ліна",    last_name: "Костенко", birth_date: new Date("1930-03-19"), nationality: "Українська" },
  { _id: ObjectId("aut000000000000000000003"), first_name: "Артур",   last_name: "Конан Дойл", birth_date: new Date("1859-05-22"), nationality: "Британська" }
]);

// Книги
db.books.insertMany([
  { title: "Захар Беркут",       isbn: "978-966-01-0001-1", published_year: 1883, total_copies: 5, available_copies: 3, genre_id: ObjectId("gen000000000000000000003"), author_ids: [ObjectId("aut000000000000000000001")] },
  { title: "Маруся Чурай",       isbn: "978-966-01-0002-2", published_year: 1979, total_copies: 4, available_copies: 4, genre_id: ObjectId("gen000000000000000000003"), author_ids: [ObjectId("aut000000000000000000002")] },
  { title: "Пес Баскервілів",    isbn: "978-966-01-0003-3", published_year: 1902, total_copies: 6, available_copies: 5, genre_id: ObjectId("gen000000000000000000002"), author_ids: [ObjectId("aut000000000000000000003")] }
]);

// Читачі
db.members.insertMany([
  { first_name: "Тетяна", last_name: "Бойко",   email: "boyko@gmail.com",  phone: "+380501234567", registered_at: new Date("2023-09-01"), membership_status: "active" },
  { first_name: "Василь", last_name: "Мельник",  email: "melnyk@ukr.net",   phone: "+380672345678", registered_at: new Date("2024-01-10"), membership_status: "active" }
]);

// Бібліотекарі
db.librarians.insertMany([
  { first_name: "Ольга", last_name: "Ткаченко", email: "tkachenko@lib.ua", hired_at: new Date("2020-03-01") }
]);

// Видача
db.loans.insertOne({
  book_id:      db.books.findOne({ title: "Пес Баскервілів" })._id,
  member_id:    db.members.findOne({ email: "boyko@gmail.com" })._id,
  librarian_id: db.librarians.findOne({ email: "tkachenko@lib.ua" })._id,
  loan_date:    new Date("2024-05-01"),
  due_date:     new Date("2024-05-15"),
  return_date:  null,
  fine_amount:  0
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти всі доступні книги
db.books.find({ available_copies: { $gt: 0 } });

// Знайти книги автора за прізвищем
const author = db.authors.findOne({ last_name: "Костенко" });
db.books.find({ author_ids: author._id });

// Оновити статус читача
db.members.updateOne(
  { email: "melnyk@ukr.net" },
  { $set: { membership_status: "expired" } }
);

// Зафіксувати повернення книги
db.loans.updateOne(
  { book_id: db.books.findOne({ title: "Пес Баскервілів" })._id, return_date: null },
  { $set: { return_date: new Date() } }
);

// Збільшити available_copies після повернення
db.books.updateOne(
  { title: "Пес Баскервілів" },
  { $inc: { available_copies: 1 } }
);

// Видалити резервацію
db.reservations.deleteOne({ _id: ObjectId("...") });
```

---

## 3. Агрегаційні запити

```js
// Читачі з простроченими видачами (return_date = null і due_date < сьогодні)
db.loans.aggregate([
  { $match: { return_date: null, due_date: { $lt: new Date() } } },
  { $lookup: { from: "members", localField: "member_id", foreignField: "_id", as: "member" } },
  { $lookup: { from: "books",   localField: "book_id",   foreignField: "_id", as: "book"   } },
  { $unwind: "$member" },
  { $unwind: "$book" },
  { $project: { "member.first_name": 1, "member.last_name": 1, "book.title": 1, due_date: 1 } }
]);

// Найпопулярніші книги (кількість видач)
db.loans.aggregate([
  { $group: { _id: "$book_id", loans_count: { $sum: 1 } } },
  { $sort: { loans_count: -1 } },
  { $limit: 5 },
  { $lookup: { from: "books", localField: "_id", foreignField: "_id", as: "book" } },
  { $unwind: "$book" },
  { $project: { "book.title": 1, loans_count: 1 } }
]);

// Кількість книг по жанрах
db.books.aggregate([
  { $group: { _id: "$genre_id", count: { $sum: 1 } } },
  { $lookup: { from: "genres", localField: "_id", foreignField: "_id", as: "genre" } },
  { $unwind: "$genre" },
  { $project: { "genre.name": 1, count: 1 } },
  { $sort: { count: -1 } }
]);
```
