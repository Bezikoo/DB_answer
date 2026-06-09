# Запити та дані: Система управління готелем

## 1. Заповнення даними

```js
// Типи номерів
db.roomtypes.insertMany([
  { _id: ObjectId("rt0000000000000000000001"), name: "Стандарт",  description: "Стандартний номер",   price_per_night: 1200, max_guests: 2 },
  { _id: ObjectId("rt0000000000000000000002"), name: "Люкс",      description: "Номер люкс з видом",  price_per_night: 3500, max_guests: 2 },
  { _id: ObjectId("rt0000000000000000000003"), name: "Апартамент",description: "Двокімнатний номер",  price_per_night: 5000, max_guests: 4 }
]);

// Номери
db.rooms.insertMany([
  { room_number: "101", floor: 1, room_type_id: ObjectId("rt0000000000000000000001"), status: "available" },
  { room_number: "102", floor: 1, room_type_id: ObjectId("rt0000000000000000000001"), status: "occupied"  },
  { room_number: "301", floor: 3, room_type_id: ObjectId("rt0000000000000000000002"), status: "available" },
  { room_number: "401", floor: 4, room_type_id: ObjectId("rt0000000000000000000003"), status: "available" }
]);

// Гості
db.guests.insertMany([
  { first_name: "Олексій", last_name: "Гордієнко", email: "gordiyenko@gmail.com", phone: "+380501112233", passport_no: "AA123456", nationality: "Українська" },
  { first_name: "Anna",    last_name: "Müller",     email: "muller@gmail.de",      phone: "+4915112345678", passport_no: "C9876543", nationality: "Німецька" }
]);

// Працівники
db.employees.insertMany([
  { first_name: "Ірина", last_name: "Власенко", position: "Адміністратор", email: "vlasenko@hotel.ua", hired_at: new Date("2022-04-01") },
  { first_name: "Сергій", last_name: "Коваль",  position: "Консьєрж",      email: "koval@hotel.ua",    hired_at: new Date("2021-08-15") }
]);

// Бронювання
db.reservations.insertOne({
  guest_id:    db.guests.findOne({ email: "gordiyenko@gmail.com" })._id,
  room_id:     db.rooms.findOne({ room_number: "301" })._id,
  employee_id: db.employees.findOne({ email: "vlasenko@hotel.ua" })._id,
  check_in:    new Date("2024-06-10"),
  check_out:   new Date("2024-06-15"),
  status:      "confirmed",
  services: [
    { name: "Сніданок", price: 200, quantity: 5, date: new Date("2024-06-10") },
    { name: "Паркінг",  price: 150, quantity: 5, date: new Date("2024-06-10") }
  ],
  total_cost: 3500 * 5 + 200 * 5 + 150 * 5
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти всі вільні номери
db.rooms.find({ status: "available" });

// Знайти вільні номери певного типу
db.rooms.find({ status: "available", room_type_id: ObjectId("rt0000000000000000000002") });

// Заїзд гостя — змінити статус номеру та бронювання
db.rooms.updateOne({ room_number: "301" }, { $set: { status: "occupied" } });
db.reservations.updateOne({ _id: ObjectId("...") }, { $set: { status: "checked_in" } });

// Додати послугу до бронювання
db.reservations.updateOne(
  { _id: ObjectId("...") },
  { $push: { services: { name: "Спа", price: 800, quantity: 1, date: new Date() } },
    $inc:  { total_cost: 800 } }
);

// Виїзд — звільнити номер
db.rooms.updateOne({ room_number: "301" }, { $set: { status: "available" } });
db.reservations.updateOne({ _id: ObjectId("...") }, { $set: { status: "checked_out" } });
```

---

## 3. Агрегаційні запити

```js
// Виручка готелю по місяцях
db.reservations.aggregate([
  { $match: { status: { $in: ["checked_out", "checked_in"] } } },
  { $group: {
      _id: { year: { $year: "$check_in" }, month: { $month: "$check_in" } },
      total_revenue: { $sum: "$total_cost" },
      bookings_count: { $sum: 1 }
  }},
  { $sort: { "_id.year": 1, "_id.month": 1 } }
]);

// Завантаженість номерів (скільки бронювань по кожному)
db.reservations.aggregate([
  { $group: { _id: "$room_id", bookings: { $sum: 1 } } },
  { $lookup: { from: "rooms", localField: "_id", foreignField: "_id", as: "room" } },
  { $unwind: "$room" },
  { $project: { "room.room_number": 1, bookings: 1 } },
  { $sort: { bookings: -1 } }
]);

// Найпопулярніші послуги
db.reservations.aggregate([
  { $unwind: "$services" },
  { $group: { _id: "$services.name", total_orders: { $sum: 1 }, total_revenue: { $sum: { $multiply: ["$services.price", "$services.quantity"] } } } },
  { $sort: { total_orders: -1 } }
]);
```
