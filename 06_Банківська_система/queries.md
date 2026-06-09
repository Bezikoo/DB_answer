# Запити та дані: Банківська система

## 1. Заповнення даними

```js
// Відділення
db.branches.insertMany([
  { _id: ObjectId("br0000000000000000000001"), name: "Відділення №1 Київ",  address: "Київ, вул. Хрещатик 22",   phone: "+380441234567" },
  { _id: ObjectId("br0000000000000000000002"), name: "Відділення №2 Львів", address: "Львів, пл. Ринок 1",       phone: "+380321234567" }
]);

// Клієнти
db.customers.insertMany([
  { _id: ObjectId("cus000000000000000000001"), first_name: "Ірина",  last_name: "Захаренко", email: "zakharenko@gmail.com", phone: "+380501234567", passport_no: "АА112233", registered_at: new Date("2023-03-15") },
  { _id: ObjectId("cus000000000000000000002"), first_name: "Максим", last_name: "Литвин",    email: "lytvyn@ukr.net",       phone: "+380672345678", passport_no: "АВ445566", registered_at: new Date("2023-07-20") }
]);

// Рахунки
db.accounts.insertMany([
  {
    account_number: "UA12345600000001",
    account_type: "checking",
    balance: 25000,
    currency: "UAH",
    customer_id: ObjectId("cus000000000000000000001"),
    branch_id: ObjectId("br0000000000000000000001"),
    opened_at: new Date("2023-03-15"),
    is_active: true,
    cards: [{ card_number: "4111 1111 1111 1111", card_type: "debit", expiry_date: new Date("2027-03-31"), is_active: true }]
  },
  {
    account_number: "UA12345600000002",
    account_type: "savings",
    balance: 50000,
    currency: "UAH",
    customer_id: ObjectId("cus000000000000000000002"),
    branch_id: ObjectId("br0000000000000000000002"),
    opened_at: new Date("2023-07-20"),
    is_active: true,
    cards: []
  }
]);

// Транзакції
db.transactions.insertMany([
  { from_account_id: null, to_account_id: db.accounts.findOne({ account_number: "UA12345600000001" })._id, type: "deposit",    amount: 5000, currency: "UAH", description: "Поповнення рахунку", created_at: new Date("2024-05-01"), status: "completed" },
  { from_account_id: db.accounts.findOne({ account_number: "UA12345600000001" })._id, to_account_id: db.accounts.findOne({ account_number: "UA12345600000002" })._id, type: "transfer", amount: 2000, currency: "UAH", description: "Переказ другу", created_at: new Date("2024-05-10"), status: "completed" }
]);
```

---

## 2. Базові запити (CRUD)

```js
// Знайти рахунки клієнта
db.accounts.find({ customer_id: ObjectId("cus000000000000000000001") });

// Оновити баланс (після транзакції)
db.accounts.updateOne({ account_number: "UA12345600000001" }, { $inc: { balance: -2000 } });
db.accounts.updateOne({ account_number: "UA12345600000002" }, { $inc: { balance:  2000 } });

// Заблокувати картку
db.accounts.updateOne(
  { account_number: "UA12345600000001", "cards.card_number": "4111 1111 1111 1111" },
  { $set: { "cards.$.is_active": false } }
);

// Знайти всі транзакції рахунку
const acc = db.accounts.findOne({ account_number: "UA12345600000001" });
db.transactions.find({ $or: [{ from_account_id: acc._id }, { to_account_id: acc._id }] }).sort({ created_at: -1 });
```

---

## 3. Агрегаційні запити

```js
// Загальні активи клієнта (сума всіх рахунків)
db.accounts.aggregate([
  { $match: { is_active: true } },
  { $group: { _id: "$customer_id", total_balance: { $sum: "$balance" } } },
  { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },
  { $unwind: "$customer" },
  { $project: { "customer.first_name": 1, "customer.last_name": 1, total_balance: 1 } },
  { $sort: { total_balance: -1 } }
]);

// Обсяг транзакцій по типах за останній місяць
db.transactions.aggregate([
  { $match: { created_at: { $gte: new Date(new Date().setDate(1)) }, status: "completed" } },
  { $group: { _id: "$type", total_amount: { $sum: "$amount" }, count: { $sum: 1 } } },
  { $sort: { total_amount: -1 } }
]);

// Клієнти з балансом нижче 1000 грн
db.accounts.aggregate([
  { $match: { balance: { $lt: 1000 }, is_active: true } },
  { $lookup: { from: "customers", localField: "customer_id", foreignField: "_id", as: "customer" } },
  { $unwind: "$customer" },
  { $project: { account_number: 1, balance: 1, "customer.first_name": 1, "customer.last_name": 1 } }
]);
```
