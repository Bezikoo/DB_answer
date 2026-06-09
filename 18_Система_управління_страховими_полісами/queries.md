# Запити та дані: Система управління страховими полісами

## 1. Заповнення даними

```js
// Типи полісів
db.policytypes.insertMany([
  { _id: ObjectId("pt0000000000000000000001"), name: "ОСЦПВ",               description: "Обов'язкове страхування цивільної відповідальності",  category: "auto"     },
  { _id: ObjectId("pt0000000000000000000002"), name: "КАСКО",               description: "Добровільне страхування транспортного засобу",          category: "auto"     },
  { _id: ObjectId("pt0000000000000000000003"), name: "Медичне страхування", description: "Страхування здоров'я та медичних витрат",               category: "health"   },
  { _id: ObjectId("pt0000000000000000000004"), name: "Страхування майна",   description: "Страхування нерухомості та майна",                      category: "property" }
]);

// Агенти
db.agents.insertMany([
  { _id: ObjectId("agt000000000000000000001"), first_name: "Валентина", last_name: "Стецюра",  email: "stetsyura@insure.ua", phone: "+380501234567", license_no: "СА-00123", hired_at: new Date("2020-03-01"), commission_pct: 8 },
  { _id: ObjectId("agt000000000000000000002"), first_name: "Богдан",   last_name: "Левченко",  email: "levchenko@insure.ua", phone: "+380672345678", license_no: "СА-00456", hired_at: new Date("2019-07-15"), commission_pct: 10 }
]);

// Клієнти
db.customers.insertMany([
  { _id: ObjectId("cus000000000000000000001"), first_name: "Євгенія",  last_name: "Яценко",    email: "yatsenko@gmail.com",   phone: "+380501111111", birth_date: new Date("1980-04-15"), address: "Київ, вул. Лесі Українки 10", registered_at: new Date("2022-01-10") },
  { _id: ObjectId("cus000000000000000000002"), first_name: "Ярослав", last_name: "Тимошенко", email: "tymoshenko@ukr.net",    phone: "+380672222222", birth_date: new Date("1975-09-28"), address: "Харків, пр. Перемоги 22",    registered_at: new Date("2021-06-20") }
]);

// Поліси
db.policies.insertMany([
  {
    policy_number:   "POL-2024-001",
    customer_id:     ObjectId("cus000000000000000000001"),
    agent_id:        ObjectId("agt000000000000000000001"),
    policy_type_id:  ObjectId("pt0000000000000000000001"),
    start_date:      new Date("2024-01-01"),
    end_date:        new Date("2024-12-31"),
    premium_amount:  1200,
    coverage_amount: 100000,
    status:          "active",
    coverages: [{ name: "Відповідальність перед третіми особами", amount: 100000 }]
  },
  {
    policy_number:   "POL-2024-002",
    customer_id:     ObjectId("cus000000000000000000002"),
    agent_id:        ObjectId("agt000000000000000000002"),
    policy_type_id:  ObjectId("pt0000000000000000000003"),
    start_date:      new Date("2024-03-01"),
    end_date:        new Date("2025-02-28"),
    premium_amount:  4800,
    coverage_amount: 500000,
    status:          "active",
    coverages: [
      { name: "Стаціонарне лікування", amount: 300000 },
      { name: "Амбулаторне лікування",  amount: 200000 }
    ]
  }
]);

// Платежі
db.payments.insertMany([
  { policy_id: db.policies.findOne({ policy_number: "POL-2024-001" })._id, amount: 1200, paid_at: new Date("2024-01-05"), method: "card",          period: "2024" },
  { policy_id: db.policies.findOne({ policy_number: "POL-2024-002" })._id, amount: 2400, paid_at: new Date("2024-03-01"), method: "bank_transfer",  period: "2024-Q1" },
  { policy_id: db.policies.findOne({ policy_number: "POL-2024-002" })._id, amount: 2400, paid_at: new Date("2024-06-01"), method: "bank_transfer",  period: "2024-Q2" }
]);

// Страховий випадок
db.claims.insertOne({
  policy_id:      db.policies.findOne({ policy_number: "POL-2024-001" })._id,
  customer_id:    ObjectId("cus000000000000000000001"),
  claim_date:     new Date("2024-05-15"),
  incident_date:  new Date("2024-05-14"),
  description:    "ДТП на перехресті вул. Хрещатик та Б. Хмельницького, пошкодження бампера іншого авто",
  amount_claimed: 25000,
  amount_approved: null,
  status:         "under_review",
  documents:      ["accident_report.pdf", "photos.zip"]
});
```

---

## 2. Базові запити (CRUD)

```js
// Активні поліси клієнта
db.policies.find({ customer_id: ObjectId("cus000000000000000000001"), status: "active" });

// Всі відкриті страхові випадки
db.claims.find({ status: { $in: ["submitted", "under_review"] } });

// Затвердити виплату
db.claims.updateOne(
  { _id: ObjectId("...") },
  { $set: { status: "approved", amount_approved: 22000, resolved_at: new Date() } }
);

// Продовжити поліс
db.policies.updateOne(
  { policy_number: "POL-2024-001" },
  { $set: { end_date: new Date("2025-12-31"), status: "active" } }
);

// Поліси, що закінчуються через 30 днів
const soon = new Date();
soon.setDate(soon.getDate() + 30);
db.policies.find({ status: "active", end_date: { $lte: soon } });
```

---

## 3. Агрегаційні запити

```js
// Загальна сума виплат по типах страхування
db.claims.aggregate([
  { $match: { status: "paid" } },
  { $lookup: { from: "policies", localField: "policy_id", foreignField: "_id", as: "policy" } },
  { $unwind: "$policy" },
  { $group: { _id: "$policy.policy_type_id", total_paid: { $sum: "$amount_approved" }, claims_count: { $sum: 1 } } },
  { $lookup: { from: "policytypes", localField: "_id", foreignField: "_id", as: "type" } },
  { $unwind: "$type" },
  { $project: { "type.name": 1, total_paid: 1, claims_count: 1 } },
  { $sort: { total_paid: -1 } }
]);

// Найуспішніші агенти (за кількістю полісів)
db.policies.aggregate([
  { $group: { _id: "$agent_id", policies_count: { $sum: 1 }, total_premium: { $sum: "$premium_amount" } } },
  { $lookup: { from: "agents", localField: "_id", foreignField: "_id", as: "agent" } },
  { $unwind: "$agent" },
  { $project: { "agent.first_name": 1, "agent.last_name": 1, policies_count: 1, total_premium: 1, commission: { $multiply: ["$total_premium", { $divide: ["$agent.commission_pct", 100] }] } } },
  { $sort: { policies_count: -1 } }
]);

// Loss ratio (виплати / премії) по типах полісів
db.policies.aggregate([
  { $lookup: { from: "claims", localField: "_id", foreignField: "policy_id", as: "claims" } },
  { $project: {
      policy_type_id: 1,
      premium_amount: 1,
      total_claimed: { $sum: "$claims.amount_approved" }
  }},
  { $group: {
      _id: "$policy_type_id",
      total_premium: { $sum: "$premium_amount" },
      total_paid:    { $sum: "$total_claimed" }
  }},
  { $project: {
      loss_ratio_pct: { $multiply: [{ $divide: ["$total_paid", "$total_premium"] }, 100] }
  }},
  { $lookup: { from: "policytypes", localField: "_id", foreignField: "_id", as: "type" } },
  { $unwind: "$type" },
  { $project: { "type.name": 1, loss_ratio_pct: { $round: ["$loss_ratio_pct", 1] } } }
]);
```
