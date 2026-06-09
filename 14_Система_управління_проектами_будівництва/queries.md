# Запити та дані: Система управління проектами будівництва

## 1. Заповнення даними

```js
// Клієнти
db.clients.insertMany([
  { name: "Андрій Коваленко", phone: "+380501234567", email: "kovalenko@gmail.com", type: "individual" },
  { name: 'ТОВ "БудГрад"',    phone: "+380441234567", email: "info@budgrad.ua",      type: "company"    }
]);

// Робітники
db.workers.insertMany([
  { _id: ObjectId("wrk000000000000000000001"), first_name: "Степан",  last_name: "Мороз",    speciality: "Прораб",        phone: "+380671111111", daily_rate: 2000 },
  { _id: ObjectId("wrk000000000000000000002"), first_name: "Василь",  last_name: "Кравець",  speciality: "Муляр",         phone: "+380672222222", daily_rate: 1200 },
  { _id: ObjectId("wrk000000000000000000003"), first_name: "Ігор",    last_name: "Сидоренко",speciality: "Електрик",      phone: "+380673333333", daily_rate: 1500 },
  { _id: ObjectId("wrk000000000000000000004"), first_name: "Олег",    last_name: "Бойченко", speciality: "Сантехнік",     phone: "+380674444444", daily_rate: 1400 }
]);

// Постачальники
db.suppliers.insertMany([
  { name: "БудМат Плюс", phone: "+380441234567", email: "bm@budmat.ua" },
  { name: "Стройкерам",  phone: "+380671234567", email: "sk@stroykeram.ua" }
]);

// Матеріали
db.materials.insertMany([
  { name: "Цемент М400",  unit: "меш",  price_per_unit: 180, supplier_id: db.suppliers.findOne({ name: "БудМат Плюс" })._id },
  { name: "Цегла М150",   unit: "шт",   price_per_unit: 8,   supplier_id: db.suppliers.findOne({ name: "Стройкерам" })._id },
  { name: "Кабель ВВГ",   unit: "м",    price_per_unit: 65,  supplier_id: db.suppliers.findOne({ name: "БудМат Плюс" })._id }
]);

// Проекти
db.projects.insertOne({
  _id: ObjectId("prj000000000000000000001"),
  name:        "Котедж на Лісовій",
  description: "Будівництво двоповерхового котеджу 200 м²",
  client_id:   db.clients.findOne({ name: "Андрій Коваленко" })._id,
  address:     "с. Лісне, вул. Садова 15",
  start_date:  new Date("2024-04-01"),
  end_date:    new Date("2024-11-30"),
  budget:      2500000,
  status:      "in_progress",
  manager_id:  ObjectId("wrk000000000000000000001"),
  worker_ids:  [ObjectId("wrk000000000000000000002"), ObjectId("wrk000000000000000000003"), ObjectId("wrk000000000000000000004")]
});

// Задачі
db.tasks.insertMany([
  { project_id: ObjectId("prj000000000000000000001"), title: "Фундамент",          assigned_to: [ObjectId("wrk000000000000000000002")], start_date: new Date("2024-04-01"), end_date: new Date("2024-04-30"), status: "done" },
  { project_id: ObjectId("prj000000000000000000001"), title: "Зведення стін",      assigned_to: [ObjectId("wrk000000000000000000002")], start_date: new Date("2024-05-01"), end_date: new Date("2024-07-31"), status: "in_progress" },
  { project_id: ObjectId("prj000000000000000000001"), title: "Електропроводка",    assigned_to: [ObjectId("wrk000000000000000000003")], start_date: new Date("2024-08-01"), end_date: new Date("2024-09-30"), status: "planned" }
]);

// Використання матеріалів
db.materialusages.insertOne({
  project_id:   ObjectId("prj000000000000000000001"),
  material_id:  db.materials.findOne({ name: "Цемент М400" })._id,
  quantity:     150,
  usage_date:   new Date("2024-04-10"),
  total_cost:   150 * 180
});

// Перевірки
db.inspections.insertOne({
  project_id: ObjectId("prj000000000000000000001"),
  inspector:  "Петренко В.О.",
  date:       new Date("2024-05-15"),
  result:     "passed",
  notes:      "Фундамент відповідає нормам"
});
```

---

## 2. Базові запити (CRUD)

```js
// Активні проекти
db.projects.find({ status: "in_progress" });

// Задачі проекту в роботі
db.tasks.find({ project_id: ObjectId("prj000000000000000000001"), status: { $ne: "done" } });

// Змінити статус задачі
db.tasks.updateOne({ _id: ObjectId("...") }, { $set: { status: "in_progress" } });

// Знайти всі матеріали використані в проекті
db.materialusages.aggregate([
  { $match: { project_id: ObjectId("prj000000000000000000001") } },
  { $lookup: { from: "materials", localField: "material_id", foreignField: "_id", as: "material" } },
  { $unwind: "$material" }
]);
```

---

## 3. Агрегаційні запити

```js
// Витрати на матеріали по проектах
db.materialusages.aggregate([
  { $group: { _id: "$project_id", total_material_cost: { $sum: "$total_cost" } } },
  { $lookup: { from: "projects", localField: "_id", foreignField: "_id", as: "project" } },
  { $unwind: "$project" },
  { $project: { "project.name": 1, total_material_cost: 1 } },
  { $sort: { total_material_cost: -1 } }
]);

// Прогрес проектів (% виконаних задач)
db.tasks.aggregate([
  { $group: {
      _id: "$project_id",
      total: { $sum: 1 },
      done: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } }
  }},
  { $project: { progress_pct: { $multiply: [{ $divide: ["$done", "$total"] }, 100] } } },
  { $lookup: { from: "projects", localField: "_id", foreignField: "_id", as: "project" } },
  { $unwind: "$project" },
  { $project: { "project.name": 1, progress_pct: { $round: ["$progress_pct", 0] } } }
]);
```
