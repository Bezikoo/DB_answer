# Запити та дані: Система управління рестораном

## 1. Заповнення даними

```js
// Категорії
db.categories.insertMany([
  { _id: ObjectId("cat000000000000000000001"), name: "Перші страви" },
  { _id: ObjectId("cat000000000000000000002"), name: "Основні страви" },
  { _id: ObjectId("cat000000000000000000003"), name: "Напої" },
  { _id: ObjectId("cat000000000000000000004"), name: "Десерти" }
]);

// Інгредієнти
db.ingredients.insertMany([
  { _id: ObjectId("ing000000000000000000001"), name: "Куряче філе", unit: "г",  stock_qty: 5000 },
  { _id: ObjectId("ing000000000000000000002"), name: "Картопля",    unit: "г",  stock_qty: 10000 },
  { _id: ObjectId("ing000000000000000000003"), name: "Вода",        unit: "мл", stock_qty: 50000 }
]);

// Страви меню
db.menuitems.insertMany([
  { name: "Борщ",              price: 95,  category_id: ObjectId("cat000000000000000000001"), is_available: true, prep_time_min: 15, ingredients: [{ ingredient_id: ObjectId("ing000000000000000000002"), name: "Картопля", quantity: 150 }] },
  { name: "Куряче філе гриль", price: 175, category_id: ObjectId("cat000000000000000000002"), is_available: true, prep_time_min: 20, ingredients: [{ ingredient_id: ObjectId("ing000000000000000000001"), name: "Куряче філе", quantity: 200 }] },
  { name: "Чай",               price: 35,  category_id: ObjectId("cat000000000000000000003"), is_available: true, prep_time_min: 3,  ingredients: [] },
  { name: "Тирамісу",          price: 120, category_id: ObjectId("cat000000000000000000004"), is_available: true, prep_time_min: 5,  ingredients: [] }
]);

// Столики
db.tables.insertMany([
  { table_number: 1, capacity: 2, status: "free" },
  { table_number: 2, capacity: 4, status: "occupied" },
  { table_number: 3, capacity: 6, status: "free" },
  { table_number: 4, capacity: 2, status: "reserved" }
]);

// Персонал
db.employees.insertMany([
  { first_name: "Андрій", last_name: "Дяченко",  role: "waiter",  phone: "+380501111111", hired_at: new Date("2023-01-15") },
  { first_name: "Оксана", last_name: "Момот",    role: "chef",    phone: "+380672222222", hired_at: new Date("2022-06-01") },
  { first_name: "Тарас",  last_name: "Величко",  role: "manager", phone: "+380933333333", hired_at: new Date("2021-03-10") }
]);

// Замовлення
db.orders.insertOne({
  table_id:    db.tables.findOne({ table_number: 2 })._id,
  waiter_id:   db.employees.findOne({ last_name: "Дяченко" })._id,
  created_at:  new Date(),
  status:      "open",
  items: [
    { menu_item_id: db.menuitems.findOne({ name: "Борщ" })._id,              item_name: "Борщ",              quantity: 2, unit_price: 95 },
    { menu_item_id: db.menuitems.findOne({ name: "Куряче філе гриль" })._id, item_name: "Куряче філе гриль", quantity: 2, unit_price: 175 },
    { menu_item_id: db.menuitems.findOne({ name: "Чай" })._id,               item_name: "Чай",               quantity: 2, unit_price: 35 }
  ],
  total_amount: 2 * 95 + 2 * 175 + 2 * 35
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти всі доступні страви
db.menuitems.find({ is_available: true }).sort({ category_id: 1 });

// Знайти вільні столики для 3+ осіб
db.tables.find({ status: "free", capacity: { $gte: 3 } });

// Позначити замовлення як оплачене і звільнити столик
db.orders.updateOne({ _id: ObjectId("...") }, { $set: { status: "paid" } });
db.tables.updateOne({ table_number: 2 }, { $set: { status: "free" } });

// Зняти страву з меню
db.menuitems.updateOne({ name: "Тирамісу" }, { $set: { is_available: false } });

// Додати позицію до відкритого замовлення
db.orders.updateOne(
  { _id: ObjectId("..."), status: "open" },
  { $push: { items: { menu_item_id: db.menuitems.findOne({ name: "Тирамісу" })._id, item_name: "Тирамісу", quantity: 1, unit_price: 120 } },
    $inc: { total_amount: 120 } }
);
```

---

## 3. Агрегаційні запити

```js
// Виручка за сьогодні
db.orders.aggregate([
  { $match: { status: "paid", created_at: { $gte: new Date(new Date().setHours(0,0,0,0)) } } },
  { $group: { _id: null, total_revenue: { $sum: "$total_amount" }, orders_count: { $sum: 1 } } }
]);

// Топ-5 найпопулярніших страв
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: { _id: "$items.item_name", total_qty: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.quantity", "$items.unit_price"] } } } },
  { $sort: { total_qty: -1 } },
  { $limit: 5 }
]);

// Завантаженість офіціантів (кількість замовлень)
db.orders.aggregate([
  { $group: { _id: "$waiter_id", orders_served: { $sum: 1 } } },
  { $lookup: { from: "employees", localField: "_id", foreignField: "_id", as: "employee" } },
  { $unwind: "$employee" },
  { $project: { "employee.first_name": 1, "employee.last_name": 1, orders_served: 1 } },
  { $sort: { orders_served: -1 } }
]);
```
