# Запити та дані: Система управління авіакомпанією

## 1. Заповнення даними

```js
// Аеропорти
db.airports.insertMany([
  { _id: ObjectId("apt000000000000000000001"), iata_code: "KBP", name: "Бориспіль",       city: "Київ",    country: "Україна" },
  { _id: ObjectId("apt000000000000000000002"), iata_code: "LWO", name: "Львів",            city: "Львів",   country: "Україна" },
  { _id: ObjectId("apt000000000000000000003"), iata_code: "WAW", name: "Варшава Окенче",   city: "Варшава", country: "Польща"  }
]);

// Літаки
db.airplanes.insertMany([
  { _id: ObjectId("air000000000000000000001"), tail_number: "UR-PSA", model: "Boeing 737-800", total_seats: 189, manufacturer: "Boeing",  year: 2018 },
  { _id: ObjectId("air000000000000000000002"), tail_number: "UR-PSB", model: "Airbus A320",    total_seats: 180, manufacturer: "Airbus",  year: 2020 }
]);

// Екіпаж
db.crewmembers.insertMany([
  { first_name: "Олексій",   last_name: "Бондаренко", role: "pilot",            license_no: "UA-P-001", email: "bondarenko@airline.ua" },
  { first_name: "Вікторія",  last_name: "Шевченко",   role: "co_pilot",         license_no: "UA-P-002", email: "shevchenko@airline.ua" },
  { first_name: "Наталія",   last_name: "Ільченко",   role: "flight_attendant", license_no: "UA-FA-01", email: "ilchenko@airline.ua"   }
]);

// Рейси
db.flights.insertOne({
  flight_number:  "PS101",
  airplane_id:    ObjectId("air000000000000000000001"),
  origin_id:      ObjectId("apt000000000000000000001"),
  destination_id: ObjectId("apt000000000000000000003"),
  departure_time: new Date("2024-06-20T08:00:00"),
  arrival_time:   new Date("2024-06-20T09:30:00"),
  status:         "scheduled",
  crew_ids: [
    db.crewmembers.findOne({ last_name: "Бондаренко" })._id,
    db.crewmembers.findOne({ last_name: "Шевченко" })._id,
    db.crewmembers.findOne({ last_name: "Ільченко" })._id
  ]
});

// Пасажири
db.passengers.insertMany([
  { first_name: "Катерина", last_name: "Гончаренко", email: "goncharenko@gmail.com", passport_no: "АА998877", nationality: "Українська" },
  { first_name: "Hans",     last_name: "Weber",       email: "weber@web.de",          passport_no: "D77665544", nationality: "Німецька"   }
]);

// Квитки
db.tickets.insertMany([
  { passenger_id: db.passengers.findOne({ last_name: "Гончаренко" })._id, flight_id: db.flights.findOne({ flight_number: "PS101" })._id, seat_number: "14A", class: "economy", price: 3500, booked_at: new Date("2024-05-01"), status: "booked", baggage: [{ weight_kg: 20, type: "checked" }] },
  { passenger_id: db.passengers.findOne({ last_name: "Weber" })._id,       flight_id: db.flights.findOne({ flight_number: "PS101" })._id, seat_number: "3B",  class: "business", price: 9000, booked_at: new Date("2024-05-02"), status: "booked", baggage: [{ weight_kg: 8, type: "carry_on" }] }
]);
```

---

## 2. Базові запити (CRUD)

```js
// Знайти рейси між двома містами на певну дату
db.flights.find({
  origin_id:      ObjectId("apt000000000000000000001"),
  destination_id: ObjectId("apt000000000000000000003"),
  departure_time: { $gte: new Date("2024-06-20"), $lt: new Date("2024-06-21") }
});

// Список пасажирів рейсу
db.tickets.aggregate([
  { $match: { flight_id: db.flights.findOne({ flight_number: "PS101" })._id, status: { $ne: "cancelled" } } },
  { $lookup: { from: "passengers", localField: "passenger_id", foreignField: "_id", as: "passenger" } },
  { $unwind: "$passenger" }
]);

// Зареєструвати пасажира на рейс
db.tickets.updateOne(
  { _id: ObjectId("...") },
  { $set: { status: "checked_in" } }
);

// Скасувати квиток
db.tickets.updateOne({ _id: ObjectId("...") }, { $set: { status: "cancelled" } });
```

---

## 3. Агрегаційні запити

```js
// Завантаженість рейсів (продано квитків / місткість)
db.tickets.aggregate([
  { $match: { status: { $ne: "cancelled" } } },
  { $group: { _id: "$flight_id", tickets_sold: { $sum: 1 } } },
  { $lookup: { from: "flights",   localField: "_id",         foreignField: "_id",      as: "flight"   } },
  { $lookup: { from: "airplanes", localField: "flight.airplane_id", foreignField: "_id", as: "airplane" } },
  { $unwind: "$flight" },
  { $project: { "flight.flight_number": 1, tickets_sold: 1, "flight.departure_time": 1 } },
  { $sort: { "flight.departure_time": 1 } }
]);

// Виручка по класах обслуговування
db.tickets.aggregate([
  { $match: { status: { $ne: "cancelled" } } },
  { $group: { _id: "$class", total_revenue: { $sum: "$price" }, tickets: { $sum: 1 } } },
  { $sort: { total_revenue: -1 } }
]);

// Найпопулярніші напрямки
db.tickets.aggregate([
  { $lookup: { from: "flights", localField: "flight_id", foreignField: "_id", as: "flight" } },
  { $unwind: "$flight" },
  { $group: { _id: { from: "$flight.origin_id", to: "$flight.destination_id" }, count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 5 }
]);
```
