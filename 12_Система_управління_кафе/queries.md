# Запити та дані: Система управління кафе

## 1. Заповнення даними

```js
// Категорії
db.categories.insertMany([
  { _id: ObjectId("cat000000000000000000001"), name: "Кава",    emoji: "☕" },
  { _id: ObjectId("cat000000000000000000002"), name: "Чай",     emoji: "🍵" },
  { _id: ObjectId("cat000000000000000000003"), name: "Десерти", emoji: "🍰" },
  { _id: ObjectId("cat000000000000000000004"), name: "Снеки",   emoji: "🥐" }
]);

// Інгредієнти
db.ingredients.insertMany([
  { _id: ObjectId("ing000000000000000000001"), name: "Кава",      unit: "г",  stock_qty: 2000, cost_per_unit: 0.5 },
  { _id: ObjectId("ing000000000000000000002"), name: "Молоко",    unit: "мл", stock_qty: 10000, cost_per_unit: 0.03 },
  { _id: ObjectId("ing000000000000000000003"), name: "Борошно",   unit: "г",  stock_qty: 5000, cost_per_unit: 0.02 }
]);

// Меню
db.menuitems.insertMany([
  { name: "Еспресо",    price: 45,  category_id: ObjectId("cat000000000000000000001"), is_available: true, prep_time_min: 2,  ingredients: [{ ingredient_id: ObjectId("ing000000000000000000001"), name: "Кава",   quantity: 7  }] },
  { name: "Латте",      price: 75,  category_id: ObjectId("cat000000000000000000001"), is_available: true, prep_time_min: 3,  ingredients: [{ ingredient_id: ObjectId("ing000000000000000000001"), name: "Кава",   quantity: 7  }, { ingredient_id: ObjectId("ing000000000000000000002"), name: "Молоко", quantity: 150 }] },
  { name: "Круасан",    price: 55,  category_id: ObjectId("cat000000000000000000004"), is_available: true, prep_time_min: 1,  ingredients: [{ ingredient_id: ObjectId("ing000000000000000000003"), name: "Борошно", quantity: 80 }] },
  { name: "Чізкейк",   price: 95,  category_id: ObjectId("cat000000000000000000003"), is_available: true, prep_time_min: 2,  ingredients: [] }
]);

// Столики
db.tables.insertMany([
  { table_number: 1, seats: 2, status: "free" },
  { table_number: 2, seats: 4, status: "free" },
  { table_number: 3, seats: 2, status: "occupied" }
]);

// Персонал
db.employees.insertMany([
  { first_name: "Соломія", last_name: "Гула",    role: "barista", phone: "+380501111111", hired_at: new Date("2023-06-01") },
  { first_name: "Тарас",   last_name: "Дорош",   role: "waiter",  phone: "+380672222222", hired_at: new Date("2023-09-15") },
  { first_name: "Олена",   last_name: "Приходько",role: "manager", phone: "+380933333333", hired_at: new Date("2022-01-10") }
]);

// Замовлення
db.orders.insertMany([
  {
    table_id:    db.tables.findOne({ table_number: 1 })._id,
    employee_id: db.employees.findOne({ last_name: "Дорош" })._id,
    type:        "dine_in",
    items: [
      { item_id: db.menuitems.findOne({ name: "Латте" })._id,   item_name: "Латте",   quantity: 2, unit_price: 75 },
      { item_id: db.menuitems.findOne({ name: "Чізкейк" })._id, item_name: "Чізкейк", quantity: 2, unit_price: 95 }
    ],
    total:     (2*75 + 2*95),
    status:    "paid",
    created_at: new Date("2024-05-20T10:30:00")
  },
  {
    table_id:    null,
    employee_id: db.employees.findOne({ last_name: "Гула" })._id,
    type:        "takeaway",
    items: [
      { item_id: db.menuitems.findOne({ name: "Еспресо" })._id, item_name: "Еспресо", quantity: 1, unit_price: 45 },
      { item_id: db.menuitems.findOne({ name: "Круасан" })._id, item_name: "Круасан", quantity: 1, unit_price: 55 }
    ],
    total:     100,
    status:    "paid",
    created_at: new Date("2024-05-20T11:00:00")
  }
]);
```

---

## 2. Базові запити (CRUD)

```js
// Поточне меню (тільки доступне)
db.menuitems.find({ is_available: true }).sort({ category_id: 1 });

// Вільні столики
db.tables.find({ status: "free" });

// Нове замовлення
db.orders.insertOne({ table_id: db.tables.findOne({ table_number: 2 })._id, employee_id: ObjectId("..."), type: "dine_in", items: [], total: 0, status: "open", created_at: new Date() });

// Змінити статус позиції в меню
db.menuitems.updateOne({ name: "Чізкейк" }, { $set: { is_available: false } });

// Виручка за день
db.orders.aggregate([
  { $match: { status: "paid", created_at: { $gte: new Date(new Date().setHours(0,0,0,0)) } } },
  { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } }
]);
```

---

## 3. Агрегаційні запити

```js
// Топ-5 позицій меню за популярністю
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: { _id: "$items.item_name", qty_sold: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.quantity", "$items.unit_price"] } } } },
  { $sort: { qty_sold: -1 } },
  { $limit: 5 }
]);

// Виручка по годинах (пікові години)
db.orders.aggregate([
  { $match: { status: "paid" } },
  { $group: { _id: { $hour: "$created_at" }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
  { $sort: { "_id": 1 } }
]);

// Порівняння dine_in vs takeaway
db.orders.aggregate([
  { $match: { status: "paid" } },
  { $group: { _id: "$type", total_revenue: { $sum: "$total" }, count: { $sum: 1 } } }
]);
```
