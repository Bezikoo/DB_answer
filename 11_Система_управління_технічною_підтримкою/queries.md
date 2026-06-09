# Запити та дані: Система управління технічною підтримкою

## 1. Заповнення даними

```js
// Категорії
db.categories.insertMany([
  { _id: ObjectId("cat000000000000000000001"), name: "Мережа",          parent_id: null },
  { _id: ObjectId("cat000000000000000000002"), name: "Програмне забезпечення", parent_id: null },
  { _id: ObjectId("cat000000000000000000003"), name: "Wi-Fi",            parent_id: ObjectId("cat000000000000000000001") }
]);

// Клієнти
db.customers.insertMany([
  { first_name: "Богдан",  last_name: "Харченко", email: "kharchenko@corp.ua", phone: "+380501234567", company: "ТОВ Альфа",  created_at: new Date("2023-05-10") },
  { first_name: "Світлана",last_name: "Попенко",  email: "popenko@firm.ua",    phone: "+380672345678", company: "ФОП Попенко",created_at: new Date("2023-08-22") }
]);

// Агенти
db.agents.insertMany([
  { first_name: "Роман",  last_name: "Зінченко",  email: "zinchenko@support.ua", department: "Мережі",  skills: ["Cisco","Wi-Fi","VPN"],      is_available: true },
  { first_name: "Юлія",   last_name: "Ткаченко",  email: "tkachenko@support.ua", department: "ПЗ",     skills: ["Windows","Linux","Office"],  is_available: true }
]);

// Тікети
db.tickets.insertMany([
  {
    title:       "Не підключається Wi-Fi на ноутбуці",
    description: "Після оновлення Windows не бачить Wi-Fi мережу",
    customer_id: db.customers.findOne({ last_name: "Харченко" })._id,
    agent_id:    db.agents.findOne({ last_name: "Зінченко" })._id,
    category_id: ObjectId("cat000000000000000000003"),
    priority:    "high",
    status:      "in_progress",
    created_at:  new Date("2024-05-15"),
    comments: [
      { author_id: db.agents.findOne({ last_name: "Зінченко" })._id, author_type: "agent", text: "Перевірте драйвери мережевого адаптера", created_at: new Date("2024-05-15T10:30:00") }
    ],
    attachments: [],
    rating: null
  },
  {
    title:       "Не запускається 1С",
    description: "1С видає помилку ліцензії після переінсталяції",
    customer_id: db.customers.findOne({ last_name: "Попенко" })._id,
    agent_id:    db.agents.findOne({ last_name: "Ткаченко" })._id,
    category_id: ObjectId("cat000000000000000000002"),
    priority:    "urgent",
    status:      "open",
    created_at:  new Date("2024-05-20"),
    comments:    [],
    attachments: [],
    rating: null
  }
]);

// База знань
db.solutions.insertOne({
  title:       "Відновлення Wi-Fi драйвера на Windows 11",
  description: "1. Відкрити Диспетчер пристроїв\n2. Знайти мережевий адаптер\n3. Видалити драйвер\n4. Перезавантажити ПК",
  category_id: ObjectId("cat000000000000000000003"),
  created_by:  db.agents.findOne({ last_name: "Зінченко" })._id,
  created_at:  new Date("2024-04-01"),
  tags:        ["wifi", "драйвер", "windows11"]
});
```

---

## 2. Базові запити (CRUD)

```js
// Всі відкриті тікети, відсортовані за пріоритетом
const priorityOrder = { urgent: 1, high: 2, medium: 3, low: 4 };
db.tickets.find({ status: { $in: ["open", "in_progress"] } }).sort({ created_at: 1 });

// Тікети конкретного клієнта
db.tickets.find({ customer_id: db.customers.findOne({ last_name: "Харченко" })._id });

// Призначити тікет агенту
db.tickets.updateOne({ _id: ObjectId("...") }, { $set: { agent_id: ObjectId("..."), status: "in_progress" } });

// Додати коментар до тікету
db.tickets.updateOne(
  { _id: ObjectId("...") },
  { $push: { comments: { author_id: ObjectId("..."), author_type: "customer", text: "Спробував, не допомогло", created_at: new Date() } } }
);

// Закрити тікет з оцінкою
db.tickets.updateOne(
  { _id: ObjectId("...") },
  { $set: { status: "closed", resolved_at: new Date(), rating: 5 } }
);
```

---

## 3. Агрегаційні запити

```js
// Середній час вирішення тікетів по агентах
db.tickets.aggregate([
  { $match: { status: "closed", resolved_at: { $exists: true } } },
  { $project: {
      agent_id: 1,
      resolution_hours: { $divide: [{ $subtract: ["$resolved_at", "$created_at"] }, 3600000] }
  }},
  { $group: { _id: "$agent_id", avg_resolution_h: { $avg: "$resolution_hours" }, closed_count: { $sum: 1 } } },
  { $lookup: { from: "agents", localField: "_id", foreignField: "_id", as: "agent" } },
  { $unwind: "$agent" },
  { $project: { "agent.first_name": 1, "agent.last_name": 1, avg_resolution_h: { $round: ["$avg_resolution_h", 1] }, closed_count: 1 } }
]);

// Статистика тікетів по категоріях
db.tickets.aggregate([
  { $group: { _id: "$category_id", count: { $sum: 1 }, avg_rating: { $avg: "$rating" } } },
  { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
  { $unwind: "$category" },
  { $project: { "category.name": 1, count: 1, avg_rating: { $round: ["$avg_rating", 1] } } },
  { $sort: { count: -1 } }
]);

// Пошук у базі знань за тегом
db.solutions.find({ tags: "wifi" });
```
