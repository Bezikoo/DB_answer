# Запити та дані: Магазин електроніки

## 1. Заповнення даними

```js
// Категорії
db.categories.insertMany([
  { _id: ObjectId("cat000000000000000000001"), name: "Смартфони", parent_id: null },
  { _id: ObjectId("cat000000000000000000002"), name: "Ноутбуки",  parent_id: null },
  { _id: ObjectId("cat000000000000000000003"), name: "iPhone",    parent_id: ObjectId("cat000000000000000000001") },
  { _id: ObjectId("cat000000000000000000004"), name: "Android",   parent_id: ObjectId("cat000000000000000000001") }
]);

// Постачальники
db.suppliers.insertMany([
  { _id: ObjectId("sup000000000000000000001"), name: "TechDistrib UA", phone: "+380501234567", email: "info@techdist.ua", address: "Київ, вул. Промислова 1" },
  { _id: ObjectId("sup000000000000000000002"), name: "GlobalTech",     phone: "+380671234567", email: "sales@globaltech.com", address: "Львів, вул. Городоцька 22" }
]);

// Продукти
db.products.insertMany([
  { name: "iPhone 15 Pro", description: "Смартфон Apple", price: 45000, stock_qty: 15, category_id: ObjectId("cat000000000000000000003"), supplier_id: ObjectId("sup000000000000000000001"), specs: { storage: "256GB", color: "Black" } },
  { name: "Samsung Galaxy S24", description: "Флагман Samsung", price: 32000, stock_qty: 20, category_id: ObjectId("cat000000000000000000004"), supplier_id: ObjectId("sup000000000000000000002"), specs: { storage: "128GB", color: "Silver" } },
  { name: "MacBook Pro 14", description: "Ноутбук Apple M3", price: 78000, stock_qty: 8, category_id: ObjectId("cat000000000000000000002"), supplier_id: ObjectId("sup000000000000000000001"), specs: { ram: "16GB", storage: "512GB" } }
]);

// Клієнти
db.customers.insertMany([
  { first_name: "Олег", last_name: "Кравченко", email: "kravchenko@gmail.com", phone: "+380501111111", address: "Київ, вул. Хрещатик 10", registered_at: new Date("2024-01-15") },
  { first_name: "Марія", last_name: "Іваненко",  email: "ivanenko@ukr.net",     phone: "+380672222222", address: "Харків, пр. Науки 5",   registered_at: new Date("2024-03-20") }
]);

// Працівники
db.employees.insertMany([
  { first_name: "Дмитро", last_name: "Сидоренко", position: "Менеджер з продажів", email: "sydorenko@shop.ua", hired_at: new Date("2023-06-01") },
  { first_name: "Анна",   last_name: "Петренко",   position: "Касир",              email: "petrenko@shop.ua",  hired_at: new Date("2023-09-15") }
]);

// Замовлення
db.orders.insertOne({
  customer_id:  db.customers.findOne({ email: "kravchenko@gmail.com" })._id,
  employee_id:  db.employees.findOne({ email: "sydorenko@shop.ua" })._id,
  order_date:   new Date("2024-05-10"),
  status:       "delivered",
  items: [
    { product_id: db.products.findOne({ name: "iPhone 15 Pro" })._id, product_name: "iPhone 15 Pro", quantity: 1, unit_price: 45000 },
    { product_id: db.products.findOne({ name: "MacBook Pro 14" })._id, product_name: "MacBook Pro 14", quantity: 1, unit_price: 78000 }
  ],
  total_amount: 123000
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти всі продукти дешевші 40000 грн, відсортовані за ціною
db.products.find({ price: { $lt: 40000 } }).sort({ price: 1 });

// Знайти продукт за назвою
db.products.findOne({ name: "MacBook Pro 14" });

// Оновити ціну продукту
db.products.updateOne(
  { name: "Samsung Galaxy S24" },
  { $set: { price: 30000 } }
);

// Зменшити stock_qty після продажу
db.products.updateOne(
  { name: "iPhone 15 Pro" },
  { $inc: { stock_qty: -1 } }
);

// Знайти всі замовлення клієнта
const customer = db.customers.findOne({ email: "kravchenko@gmail.com" });
db.orders.find({ customer_id: customer._id });

// Змінити статус замовлення
db.orders.updateOne(
  { _id: ObjectId("...") },
  { $set: { status: "shipped" } }
);

// Видалити клієнта
db.customers.deleteOne({ email: "ivanenko@ukr.net" });
```

---

## 3. Агрегаційні запити

```js
// Топ-3 найдорожчих продукти з назвою категорії
db.products.aggregate([
  { $sort: { price: -1 } },
  { $limit: 3 },
  { $lookup: {
      from: "categories",
      localField: "category_id",
      foreignField: "_id",
      as: "category"
  }},
  { $unwind: "$category" },
  { $project: { name: 1, price: 1, "category.name": 1 } }
]);

// Загальна сума продажів по кожному клієнту
db.orders.aggregate([
  { $match: { status: { $in: ["delivered", "shipped"] } } },
  { $group: {
      _id: "$customer_id",
      total_spent: { $sum: "$total_amount" },
      orders_count: { $sum: 1 }
  }},
  { $lookup: {
      from: "customers",
      localField: "_id",
      foreignField: "_id",
      as: "customer"
  }},
  { $unwind: "$customer" },
  { $project: {
      "customer.first_name": 1,
      "customer.last_name": 1,
      total_spent: 1,
      orders_count: 1
  }},
  { $sort: { total_spent: -1 } }
]);

// Кількість продуктів по категоріях
db.products.aggregate([
  { $group: { _id: "$category_id", count: { $sum: 1 }, avg_price: { $avg: "$price" } } },
  { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
  { $unwind: "$category" },
  { $project: { "category.name": 1, count: 1, avg_price: { $round: ["$avg_price", 2] } } }
]);

// Товари з залишком нижче 10 одиниць
db.products.find({ stock_qty: { $lt: 10 } }, { name: 1, stock_qty: 1 }).sort({ stock_qty: 1 });
```
