# Запити та дані: Система управління туристичного агентства

## 1. Заповнення даними

```js
// Напрямки
db.destinations.insertMany([
  { _id: ObjectId("dst000000000000000000001"), country: "Туреччина", city: "Анталья",  description: "Курорт на середземноморському узбережжі", climate: "Середземноморський", best_months: ["Травень","Червень","Вересень"] },
  { _id: ObjectId("dst000000000000000000002"), country: "Єгипет",   city: "Шарм-ель-Шейх", description: "Курорт на Червоному морі", climate: "Субтропічний пустельний", best_months: ["Жовтень","Листопад","Квітень"] },
  { _id: ObjectId("dst000000000000000000003"), country: "Австрія",  city: "Відень",    description: "Столиця класичної Європи", climate: "Помірний", best_months: ["Квітень","Травень","Вересень"] }
]);

// Готелі
db.hotels.insertMany([
  { name: "Rixos Premium Belek",    destination_id: ObjectId("dst000000000000000000001"), stars: 5, address: "Belek, Antalya", amenities: ["Басейн","SPA","All inclusive"], price_per_night: 150 },
  { name: "Pickalbatros Aqua Park", destination_id: ObjectId("dst000000000000000000002"), stars: 4, address: "Sharm El Sheikh", amenities: ["Аквапарк","Снorkeling"], price_per_night: 90 },
  { name: "Hotel Sacher Wien",      destination_id: ObjectId("dst000000000000000000003"), stars: 5, address: "Philharmoniker Str. 4, Wien", amenities: ["СПА","Ресторан"], price_per_night: 400 }
]);

// Тури
db.tours.insertMany([
  { name: "Анталья 10 ночей All-In", destination_id: ObjectId("dst000000000000000000001"), hotel_id: db.hotels.findOne({ name: "Rixos Premium Belek" })._id, duration_days: 11, price: 32000, departure_date: new Date("2024-07-01"), return_date: new Date("2024-07-11"), max_tourists: 20, includes: ["Перельот","Харчування","Трансфер"], transport_type: "plane" },
  { name: "Шарм 7 ночей",            destination_id: ObjectId("dst000000000000000000002"), hotel_id: db.hotels.findOne({ name: "Pickalbatros Aqua Park" })._id, duration_days: 8,  price: 22000, departure_date: new Date("2024-10-15"), return_date: new Date("2024-10-22"), max_tourists: 15, includes: ["Перельот","Харчування"],          transport_type: "plane" }
]);

// Гіди
db.guides.insertMany([
  { first_name: "Аліна",  last_name: "Семенченко", languages: ["Українська","Англійська","Турецька"], phone: "+380501234567", experience_years: 7 },
  { first_name: "Дмитро", last_name: "Захаров",    languages: ["Українська","Польська","Арабська"],  phone: "+380672345678", experience_years: 5 }
]);

// Клієнти
db.customers.insertMany([
  { first_name: "Наталія",last_name: "Горобець",   email: "horobets@gmail.com",  phone: "+380501111111", birth_date: new Date("1985-06-20") },
  { first_name: "Андрій", last_name: "Рябченко",   email: "ryabchenko@ukr.net",  phone: "+380672222222", birth_date: new Date("1990-12-05") }
]);

// Бронювання
db.bookings.insertOne({
  customer_id:    db.customers.findOne({ last_name: "Горобець" })._id,
  tour_id:        db.tours.findOne({ name: "Анталья 10 ночей All-In" })._id,
  guide_id:       db.guides.findOne({ last_name: "Семенченко" })._id,
  booked_at:      new Date("2024-05-10"),
  tourists_count: 2,
  total_price:    64000,
  status:         "confirmed",
  payments: [
    { amount: 20000, paid_at: new Date("2024-05-10"), method: "card" },
    { amount: 44000, paid_at: new Date("2024-06-01"), method: "bank_transfer" }
  ]
});
```

---

## 2. Базові запити (CRUD)

```js
// Тури, що відправляються у липні 2024
db.tours.find({ departure_date: { $gte: new Date("2024-07-01"), $lt: new Date("2024-08-01") } });

// Знайти доступні тури за напрямком (Туреччина)
db.tours.aggregate([
  { $lookup: { from: "destinations", localField: "destination_id", foreignField: "_id", as: "dest" } },
  { $unwind: "$dest" },
  { $match: { "dest.country": "Туреччина" } }
]);

// Підтвердити оплату
db.bookings.updateOne({ _id: ObjectId("...") }, { $set: { status: "paid" } });

// Додати платіж до бронювання
db.bookings.updateOne(
  { _id: ObjectId("...") },
  { $push: { payments: { amount: 10000, paid_at: new Date(), method: "cash" } } }
);
```

---

## 3. Агрегаційні запити

```js
// Дохід по напрямках
db.bookings.aggregate([
  { $match: { status: { $in: ["confirmed","paid"] } } },
  { $lookup: { from: "tours", localField: "tour_id", foreignField: "_id", as: "tour" } },
  { $unwind: "$tour" },
  { $group: { _id: "$tour.destination_id", total_revenue: { $sum: "$total_price" }, bookings: { $sum: 1 } } },
  { $lookup: { from: "destinations", localField: "_id", foreignField: "_id", as: "dest" } },
  { $unwind: "$dest" },
  { $project: { "dest.country": 1, "dest.city": 1, total_revenue: 1, bookings: 1 } },
  { $sort: { total_revenue: -1 } }
]);

// Завантаженість турів (скільки туристів заброньовано)
db.bookings.aggregate([
  { $match: { status: { $ne: "cancelled" } } },
  { $group: { _id: "$tour_id", tourists_booked: { $sum: "$tourists_count" } } },
  { $lookup: { from: "tours", localField: "_id", foreignField: "_id", as: "tour" } },
  { $unwind: "$tour" },
  { $project: {
      "tour.name": 1,
      tourists_booked: 1,
      "tour.max_tourists": 1,
      fill_pct: { $multiply: [{ $divide: ["$tourists_booked", "$tour.max_tourists"] }, 100] }
  }}
]);
```
