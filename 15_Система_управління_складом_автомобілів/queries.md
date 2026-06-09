# Запити та дані: Система управління складом автомобілів

## 1. Заповнення даними

```js
// Марки
db.brands.insertMany([
  { _id: ObjectId("brd000000000000000000001"), name: "Toyota",   country: "Японія"  },
  { _id: ObjectId("brd000000000000000000002"), name: "BMW",      country: "Німеччина"},
  { _id: ObjectId("brd000000000000000000003"), name: "Tesla",    country: "США"     }
]);

// Моделі
db.carmodels.insertMany([
  { _id: ObjectId("mdl000000000000000000001"), name: "Camry",    brand_id: ObjectId("brd000000000000000000001"), body_type: "sedan",  engine_volume: 2.5, fuel_type: "petrol" },
  { _id: ObjectId("mdl000000000000000000002"), name: "RAV4",     brand_id: ObjectId("brd000000000000000000001"), body_type: "suv",    engine_volume: 2.0, fuel_type: "hybrid" },
  { _id: ObjectId("mdl000000000000000000003"), name: "X5",       brand_id: ObjectId("brd000000000000000000002"), body_type: "suv",    engine_volume: 3.0, fuel_type: "diesel" },
  { _id: ObjectId("mdl000000000000000000004"), name: "Model Y",  brand_id: ObjectId("brd000000000000000000003"), body_type: "suv",    engine_volume: null, fuel_type: "electric" }
]);

// Автомобілі
db.cars.insertMany([
  { vin: "JT2BF22K1W0123456", model_id: ObjectId("mdl000000000000000000001"), year: 2023, color: "Срібний",  mileage: 5000,  price: 1250000, status: "available", features: ["Клімат-контроль","Круїз-контроль"] },
  { vin: "JTMBFREV1HJ123457", model_id: ObjectId("mdl000000000000000000002"), year: 2024, color: "Білий",    mileage: 0,     price: 1650000, status: "available", features: ["Панорамна крыша","AWD","Камера"] },
  { vin: "WBAFR9C50BC123458", model_id: ObjectId("mdl000000000000000000003"), year: 2022, color: "Чорний",   mileage: 35000, price: 2100000, status: "reserved",  features: ["Шкіра","Адаптивний круїз"] },
  { vin: "5YJ3E1EB1MF123459", model_id: ObjectId("mdl000000000000000000004"), year: 2024, color: "Червоний", mileage: 100,   price: 1950000, status: "available", features: ["Autopilot","FSD"] }
]);

// Клієнти
db.customers.insertMany([
  { first_name: "Олег",    last_name: "Білоус",     email: "bilous@gmail.com",   phone: "+380501234567" },
  { first_name: "Крістіна",last_name: "Марченко",   email: "marchenko@ukr.net",  phone: "+380672345678" }
]);

// Працівники
db.employees.insertMany([
  { first_name: "Ростислав",last_name: "Гнатюк",    position: "salesperson", email: "gnatyuk@auto.ua",   hired_at: new Date("2022-03-01") },
  { first_name: "Микола",   last_name: "Кириленко",  position: "mechanic",    email: "kyrylenko@auto.ua", hired_at: new Date("2021-06-15") }
]);

// Продаж
db.sales.insertOne({
  car_id:       db.cars.findOne({ vin: "JT2BF22K1W0123456" })._id,
  customer_id:  db.customers.findOne({ last_name: "Білоус" })._id,
  employee_id:  db.employees.findOne({ last_name: "Гнатюк" })._id,
  sale_date:    new Date("2024-05-20"),
  sale_price:   1230000,
  payment_type: "cash"
});

// Оновити статус авто після продажу
db.cars.updateOne({ vin: "JT2BF22K1W0123456" }, { $set: { status: "sold" } });

// Сервісне обслуговування
db.servicerecords.insertOne({
  car_id:      db.cars.findOne({ vin: "WBAFR9C50BC123458" })._id,
  mechanic_id: db.employees.findOne({ last_name: "Кириленко" })._id,
  date:        new Date("2024-04-10"),
  description: "ТО-3 (45000 км): заміна масла, фільтрів",
  cost:        4500,
  parts_used: [
    { part_name: "Масло 5W-30 5L", quantity: 1, part_cost: 800 },
    { part_name: "Масляний фільтр", quantity: 1, part_cost: 350 }
  ]
});
```

---

## 2. Базові запити (CRUD)

```js
// Доступні авто для продажу
db.cars.find({ status: "available" }).sort({ price: 1 });

// Електромобілі у наявності
db.cars.aggregate([
  { $match: { status: "available" } },
  { $lookup: { from: "carmodels", localField: "model_id", foreignField: "_id", as: "model" } },
  { $unwind: "$model" },
  { $match: { "model.fuel_type": "electric" } }
]);

// Зарезервувати авто
db.cars.updateOne({ vin: "JTMBFREV1HJ123457" }, { $set: { status: "reserved" } });

// Знайти всі сервісні записи авто
db.servicerecords.find({ car_id: db.cars.findOne({ vin: "WBAFR9C50BC123458" })._id }).sort({ date: -1 });
```

---

## 3. Агрегаційні запити

```js
// Виручка від продажів по місяцях
db.sales.aggregate([
  { $group: {
      _id: { year: { $year: "$sale_date" }, month: { $month: "$sale_date" } },
      total_revenue: { $sum: "$sale_price" },
      cars_sold: { $sum: 1 }
  }},
  { $sort: { "_id.year": 1, "_id.month": 1 } }
]);

// Найпопулярніші марки по кількості продажів
db.sales.aggregate([
  { $lookup: { from: "cars",      localField: "car_id",      foreignField: "_id", as: "car"   } },
  { $unwind: "$car" },
  { $lookup: { from: "carmodels", localField: "car.model_id",foreignField: "_id", as: "model" } },
  { $unwind: "$model" },
  { $group: { _id: "$model.brand_id", sales: { $sum: 1 } } },
  { $lookup: { from: "brands", localField: "_id", foreignField: "_id", as: "brand" } },
  { $unwind: "$brand" },
  { $project: { "brand.name": 1, sales: 1 } },
  { $sort: { sales: -1 } }
]);

// Авто, які потребують ТО (пробіг > 10000 після останнього обслуговування)
db.cars.find({ status: { $ne: "sold" }, mileage: { $gt: 10000 } }, { vin: 1, mileage: 1 });
```
