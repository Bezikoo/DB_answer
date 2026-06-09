# Запити та дані: Система управління складом

## 1. Заповнення даними

```js
// Категорії
db.categories.insertMany([
  { _id: ObjectId("cat000000000000000000001"), name: "Електроніка",  parent_id: null },
  { _id: ObjectId("cat000000000000000000002"), name: "Побутова хімія", parent_id: null },
  { _id: ObjectId("cat000000000000000000003"), name: "Телевізори",   parent_id: ObjectId("cat000000000000000000001") }
]);

// Постачальники
db.suppliers.insertMany([
  { _id: ObjectId("sup000000000000000000001"), name: "Склад-Центр",    phone: "+380441234567", email: "info@sklad.ua",    contact_person: "Ігор Павленко" },
  { _id: ObjectId("sup000000000000000000002"), name: "ТехноПостач",    phone: "+380671234567", email: "tp@techno.ua",     contact_person: "Людмила Шевченко" }
]);

// Товари
db.products.insertMany([
  { sku: "TV-LG-55",    name: "Телевізор LG 55\"",  unit: "шт", category_id: ObjectId("cat000000000000000000003"), supplier_id: ObjectId("sup000000000000000000001") },
  { sku: "CLEAN-FAIRY", name: "Fairy 500мл",        unit: "шт", category_id: ObjectId("cat000000000000000000002"), supplier_id: ObjectId("sup000000000000000000002") },
  { sku: "PHN-SAM-S24", name: "Samsung Galaxy S24", unit: "шт", category_id: ObjectId("cat000000000000000000001"), supplier_id: ObjectId("sup000000000000000000001") }
]);

// Склади
db.warehouses.insertMany([
  { _id: ObjectId("wh0000000000000000000001"), name: "Склад №1 Київ",  address: "Київ, вул. Складська 1", capacity: 10000 },
  { _id: ObjectId("wh0000000000000000000002"), name: "Склад №2 Харків",address: "Харків, вул. Промислова 5", capacity: 8000 }
]);

// Залишки
db.inventories.insertMany([
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: db.products.findOne({ sku: "TV-LG-55" })._id,    quantity: 50, min_quantity: 10, updated_at: new Date() },
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: db.products.findOne({ sku: "CLEAN-FAIRY" })._id, quantity: 200, min_quantity: 50, updated_at: new Date() },
  { warehouse_id: ObjectId("wh0000000000000000000002"), product_id: db.products.findOne({ sku: "PHN-SAM-S24" })._id, quantity: 30, min_quantity: 5, updated_at: new Date() }
]);

// Замовлення від постачальника
db.orders.insertOne({
  order_type:   "incoming",
  supplier_id:  ObjectId("sup000000000000000000001"),
  warehouse_id: ObjectId("wh0000000000000000000001"),
  order_date:   new Date("2024-05-15"),
  status:       "completed",
  items: [
    { product_id: db.products.findOne({ sku: "TV-LG-55" })._id, product_name: "Телевізор LG 55\"", quantity: 20, unit_price: 15000 }
  ]
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти всі товари з критично низьким залишком
db.inventories.find({ $expr: { $lte: ["$quantity", "$min_quantity"] } });

// Залишки конкретного товару на всіх складах
const product = db.products.findOne({ sku: "TV-LG-55" });
db.inventories.find({ product_id: product._id });

// Поповнити залишок
db.inventories.updateOne(
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: product._id },
  { $inc: { quantity: 20 }, $set: { updated_at: new Date() } }
);

// Змінити статус замовлення
db.orders.updateOne({ _id: ObjectId("...") }, { $set: { status: "approved" } });
```

---

## 3. Агрегаційні запити

```js
// Загальна вартість запасів по складах
db.inventories.aggregate([
  { $lookup: { from: "products", localField: "product_id", foreignField: "_id", as: "product" } },
  { $unwind: "$product" },
  { $lookup: { from: "warehouses", localField: "warehouse_id", foreignField: "_id", as: "warehouse" } },
  { $unwind: "$warehouse" },
  { $group: {
      _id: "$warehouse.name",
      total_items: { $sum: "$quantity" }
  }},
  { $sort: { total_items: -1 } }
]);

// Товари нижче мінімального порогу (потрібне поповнення)
db.inventories.aggregate([
  { $match: { $expr: { $lt: ["$quantity", "$min_quantity"] } } },
  { $lookup: { from: "products",   localField: "product_id",   foreignField: "_id", as: "product"   } },
  { $lookup: { from: "warehouses", localField: "warehouse_id", foreignField: "_id", as: "warehouse" } },
  { $unwind: "$product" },
  { $unwind: "$warehouse" },
  { $project: { "product.name": 1, "warehouse.name": 1, quantity: 1, min_quantity: 1,
      shortage: { $subtract: ["$min_quantity", "$quantity"] } } }
]);
```
