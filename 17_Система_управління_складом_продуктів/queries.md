# Запити та дані: Система управління складом продуктів харчування

## 1. Заповнення даними

```js
// Категорії
db.categories.insertMany([
  { _id: ObjectId("cat000000000000000000001"), name: "Молочні продукти", parent_id: null },
  { _id: ObjectId("cat000000000000000000002"), name: "М'ясо та птиця",   parent_id: null },
  { _id: ObjectId("cat000000000000000000003"), name: "Сири",              parent_id: ObjectId("cat000000000000000000001") }
]);

// Постачальники
db.suppliers.insertMany([
  { name: "Молочний Шлях",   phone: "+380441234567", email: "info@milkway.ua",  contact_person: "Ірина Власюк",  license_no: "МЛ-001" },
  { name: "М'ясопереробний завод № 3", phone: "+380671234567", email: "mz3@ukr.net", contact_person: "Сергій Бабенко", license_no: "МЯ-003" }
]);

// Продукти
db.products.insertMany([
  { name: "Молоко 2.5% 1л",  sku: "MLK-25-1L", category_id: ObjectId("cat000000000000000000001"), supplier_id: db.suppliers.findOne({ name: "Молочний Шлях" })._id,   unit: "шт", price_per_unit: 38,  storage_temp_c: 4,  shelf_life_days: 7  },
  { name: "Сир твердий 1кг", sku: "CHE-HRD-1K", category_id: ObjectId("cat000000000000000000003"), supplier_id: db.suppliers.findOne({ name: "Молочний Шлях" })._id,   unit: "кг", price_per_unit: 320, storage_temp_c: 6,  shelf_life_days: 60 },
  { name: "Куряче філе 1кг", sku: "CHK-FIL-1K", category_id: ObjectId("cat000000000000000000002"), supplier_id: db.suppliers.findOne({ name: "М'ясопереробний завод № 3" })._id, unit: "кг", price_per_unit: 165, storage_temp_c: 2,  shelf_life_days: 5  }
]);

// Склади
db.warehouses.insertMany([
  { _id: ObjectId("wh0000000000000000000001"), name: "Холодильний склад А", address: "Київ, вул. Складська 5",  temp_zone: "chilled", capacity_kg: 5000 },
  { _id: ObjectId("wh0000000000000000000002"), name: "Морозильний склад Б", address: "Київ, вул. Складська 7",  temp_zone: "frozen",  capacity_kg: 3000 }
]);

// Залишки
db.inventories.insertMany([
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: db.products.findOne({ sku: "MLK-25-1L"  })._id, quantity: 500, expiry_date: new Date("2024-06-05"), batch_no: "B240601", received_at: new Date("2024-05-29"), min_threshold: 50 },
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: db.products.findOne({ sku: "CHE-HRD-1K" })._id, quantity: 200, expiry_date: new Date("2024-07-28"), batch_no: "C240515", received_at: new Date("2024-05-15"), min_threshold: 30 },
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: db.products.findOne({ sku: "CHK-FIL-1K" })._id, quantity: 100, expiry_date: new Date("2024-06-03"), batch_no: "P240601", received_at: new Date("2024-05-29"), min_threshold: 20 }
]);

// Замовлення постачання
db.supplyorders.insertOne({
  supplier_id:  db.suppliers.findOne({ name: "Молочний Шлях" })._id,
  warehouse_id: ObjectId("wh0000000000000000000001"),
  order_date:   new Date("2024-05-28"),
  status:       "delivered",
  items: [
    { product_id: db.products.findOne({ sku: "MLK-25-1L" })._id, product_name: "Молоко 2.5% 1л", quantity: 500, unit_price: 36 },
    { product_id: db.products.findOne({ sku: "CHE-HRD-1K" })._id, product_name: "Сир твердий 1кг", quantity: 100, unit_price: 300 }
  ]
});

// Сповіщення про закінчення терміну
db.expiryalerts.insertMany([
  { product_id: db.products.findOne({ sku: "MLK-25-1L" })._id,  warehouse_id: ObjectId("wh0000000000000000000001"), expiry_date: new Date("2024-06-05"), quantity: 500, alert_sent: false },
  { product_id: db.products.findOne({ sku: "CHK-FIL-1K" })._id, warehouse_id: ObjectId("wh0000000000000000000001"), expiry_date: new Date("2024-06-03"), quantity: 100, alert_sent: false }
]);
```

---

## 2. Базові запити (CRUD)

```js
// Продукти, що закінчуються через 3 дні
const threeDaysLater = new Date();
threeDaysLater.setDate(threeDaysLater.getDate() + 3);
db.inventories.find({ expiry_date: { $lte: threeDaysLater } });

// Залишки нижче порогу
db.inventories.find({ $expr: { $lte: ["$quantity", "$min_threshold"] } });

// Списати прострочений товар
db.inventories.updateOne(
  { product_id: ObjectId("..."), expiry_date: { $lt: new Date() } },
  { $set: { quantity: 0 } }
);

// Поповнити залишки після отримання постачання
db.inventories.updateOne(
  { warehouse_id: ObjectId("wh0000000000000000000001"), product_id: db.products.findOne({ sku: "MLK-25-1L" })._id },
  { $inc: { quantity: 200 }, $set: { updated_at: new Date() } }
);

// Позначити сповіщення як надіслане
db.expiryalerts.updateMany({ alert_sent: false }, { $set: { alert_sent: true } });
```

---

## 3. Агрегаційні запити

```js
// Продукти з терміном придатності < 3 дні (критичний список)
db.inventories.aggregate([
  { $match: { expiry_date: { $lt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) }, quantity: { $gt: 0 } } },
  { $lookup: { from: "products",   localField: "product_id",   foreignField: "_id", as: "product"   } },
  { $lookup: { from: "warehouses", localField: "warehouse_id", foreignField: "_id", as: "warehouse" } },
  { $unwind: "$product" },
  { $unwind: "$warehouse" },
  { $project: { "product.name": 1, "warehouse.name": 1, quantity: 1, expiry_date: 1 } },
  { $sort: { expiry_date: 1 } }
]);

// Загальна вартість запасів по категоріях
db.inventories.aggregate([
  { $lookup: { from: "products", localField: "product_id", foreignField: "_id", as: "product" } },
  { $unwind: "$product" },
  { $group: { _id: "$product.category_id", total_qty: { $sum: "$quantity" }, total_value: { $sum: { $multiply: ["$quantity", "$product.price_per_unit"] } } } },
  { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
  { $unwind: "$category" },
  { $project: { "category.name": 1, total_qty: 1, total_value: 1 } }
]);

// Активність постачань по постачальниках
db.supplyorders.aggregate([
  { $match: { status: "delivered" } },
  { $group: { _id: "$supplier_id", orders_count: { $sum: 1 } } },
  { $lookup: { from: "suppliers", localField: "_id", foreignField: "_id", as: "supplier" } },
  { $unwind: "$supplier" },
  { $project: { "supplier.name": 1, orders_count: 1 } },
  { $sort: { orders_count: -1 } }
]);
```
