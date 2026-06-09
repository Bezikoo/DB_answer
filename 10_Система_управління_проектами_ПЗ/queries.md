# Запити та дані: Система управління проектами розробки ПЗ

## 1. Заповнення даними

```js
// Користувачі
db.users.insertMany([
  { _id: ObjectId("usr000000000000000000001"), username: "dev_alex",   email: "alex@dev.com",    full_name: "Олексій Руденко",  role: "manager",   skills: ["Agile","Scrum"],              joined_at: new Date("2022-01-10") },
  { _id: ObjectId("usr000000000000000000002"), username: "dev_oksana", email: "oksana@dev.com",  full_name: "Оксана Лисенко",   role: "developer", skills: ["JavaScript","React","Node.js"], joined_at: new Date("2022-03-15") },
  { _id: ObjectId("usr000000000000000000003"), username: "dev_ivan",   email: "ivan@dev.com",    full_name: "Іван Костенко",    role: "developer", skills: ["Python","Django","PostgreSQL"], joined_at: new Date("2022-06-01") },
  { _id: ObjectId("usr000000000000000000004"), username: "qa_yana",    email: "yana@dev.com",    full_name: "Яна Клименко",     role: "tester",    skills: ["Selenium","Jest","Cypress"],    joined_at: new Date("2023-01-20") }
]);

// Проект
db.projects.insertOne({
  _id: ObjectId("prj000000000000000000001"),
  name:        "CRM система",
  description: "Розробка CRM для відділу продажів",
  status:      "active",
  owner_id:    ObjectId("usr000000000000000000001"),
  member_ids:  [ObjectId("usr000000000000000000002"), ObjectId("usr000000000000000000003"), ObjectId("usr000000000000000000004")],
  start_date:  new Date("2024-01-01"),
  end_date:    new Date("2024-12-31"),
  tech_stack:  ["React", "Node.js", "MongoDB"]
});

// Спринт
db.sprints.insertOne({
  _id: ObjectId("spr000000000000000000001"),
  project_id: ObjectId("prj000000000000000000001"),
  name:       "Sprint 1",
  goal:       "Реалізувати авторизацію та базові CRUD",
  start_date: new Date("2024-02-01"),
  end_date:   new Date("2024-02-14"),
  status:     "completed"
});

// Задачі
db.tasks.insertMany([
  { project_id: ObjectId("prj000000000000000000001"), sprint_id: ObjectId("spr000000000000000000001"), title: "Налаштування JWT авторизації", type: "feature", status: "done",        priority: "high",   assignee_id: ObjectId("usr000000000000000000002"), reporter_id: ObjectId("usr000000000000000000001"), story_points: 5, created_at: new Date("2024-02-01"), comments: [] },
  { project_id: ObjectId("prj000000000000000000001"), sprint_id: ObjectId("spr000000000000000000001"), title: "API для управління клієнтами", type: "feature", status: "in_progress", priority: "high",   assignee_id: ObjectId("usr000000000000000000003"), reporter_id: ObjectId("usr000000000000000000001"), story_points: 8, created_at: new Date("2024-02-02"), comments: [] },
  { project_id: ObjectId("prj000000000000000000001"), sprint_id: null,                                 title: "Тести для авторизації",        type: "task",    status: "todo",        priority: "medium", assignee_id: ObjectId("usr000000000000000000004"), reporter_id: ObjectId("usr000000000000000000001"), story_points: 3, created_at: new Date("2024-02-10"), comments: [] }
]);

// Баг
db.bugs.insertOne({
  project_id:  ObjectId("prj000000000000000000001"),
  title:       "Токен не оновлюється після expiry",
  description: "JWT токен повертає 401 після закінчення терміну без спроби refresh",
  severity:    "major",
  status:      "open",
  reported_by: ObjectId("usr000000000000000000004"),
  assigned_to: ObjectId("usr000000000000000000002"),
  created_at:  new Date("2024-02-12")
});
```

---

## 2. Базові запити (CRUD)

```js
// Всі задачі проекту, відсортовані за пріоритетом
db.tasks.find({ project_id: ObjectId("prj000000000000000000001") }).sort({ priority: 1, created_at: 1 });

// Задачі у поточному спринті
db.tasks.find({ sprint_id: ObjectId("spr000000000000000000001"), status: { $ne: "done" } });

// Перемістити задачу на наступний статус
db.tasks.updateOne({ _id: ObjectId("...") }, { $set: { status: "review" } });

// Додати коментар до задачі
db.tasks.updateOne(
  { _id: ObjectId("...") },
  { $push: { comments: { author_id: ObjectId("usr000000000000000000002"), text: "Готово до ревʼю", created_at: new Date() } } }
);

// Закрити баг
db.bugs.updateOne({ _id: ObjectId("...") }, { $set: { status: "resolved" } });
```

---

## 3. Агрегаційні запити

```js
// Velocity спринту (сума story points виконаних задач)
db.tasks.aggregate([
  { $match: { sprint_id: ObjectId("spr000000000000000000001"), status: "done" } },
  { $group: { _id: "$sprint_id", velocity: { $sum: "$story_points" }, done_count: { $sum: 1 } } }
]);

// Завантаженість розробників (задачі в статусі in_progress)
db.tasks.aggregate([
  { $match: { status: { $in: ["in_progress", "review"] } } },
  { $group: { _id: "$assignee_id", active_tasks: { $sum: 1 }, total_points: { $sum: "$story_points" } } },
  { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
  { $unwind: "$user" },
  { $project: { "user.full_name": 1, "user.role": 1, active_tasks: 1, total_points: 1 } },
  { $sort: { active_tasks: -1 } }
]);

// Розподіл багів по рівнях серйозності
db.bugs.aggregate([
  { $match: { status: { $ne: "closed" } } },
  { $group: { _id: "$severity", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);
```
