# Запити та дані: Система управління магазину відеоігор

## 1. Заповнення даними

```js
// Платформи
db.platforms.insertMany([
  { _id: ObjectId("plt000000000000000000001"), name: "PlayStation 5", manufacturer: "Sony"      },
  { _id: ObjectId("plt000000000000000000002"), name: "Xbox Series X", manufacturer: "Microsoft" },
  { _id: ObjectId("plt000000000000000000003"), name: "PC",            manufacturer: "Various"   },
  { _id: ObjectId("plt000000000000000000004"), name: "Nintendo Switch",manufacturer: "Nintendo"  }
]);

// Жанри
db.genres.insertMany([
  { _id: ObjectId("gen000000000000000000001"), name: "RPG"     },
  { _id: ObjectId("gen000000000000000000002"), name: "Action"  },
  { _id: ObjectId("gen000000000000000000003"), name: "Sports"  },
  { _id: ObjectId("gen000000000000000000004"), name: "Strategy"}
]);

// Видавці
db.publishers.insertMany([
  { _id: ObjectId("pub000000000000000000001"), name: "Sony Interactive", country: "США",   website: "sie.com"    },
  { _id: ObjectId("pub000000000000000000002"), name: "CD Projekt Red",   country: "Польща",website: "cdprojekt.com" },
  { _id: ObjectId("pub000000000000000000003"), name: "EA Sports",        country: "США",   website: "ea.com"     }
]);

// Ігри
db.games.insertMany([
  { title: "The Witcher 3: Wild Hunt", description: "Епічна RPG", release_date: new Date("2015-05-19"), age_rating: "18+", price: 799,  stock_qty: 25, publisher_id: ObjectId("pub000000000000000000002"), platform_ids: [ObjectId("plt000000000000000000003"), ObjectId("plt000000000000000000001")], genre_ids: [ObjectId("gen000000000000000000001")], is_digital: false },
  { title: "FC 25",                    description: "Футбольний симулятор", release_date: new Date("2024-09-27"), age_rating: "3+",  price: 1499, stock_qty: 50, publisher_id: ObjectId("pub000000000000000000003"), platform_ids: [ObjectId("plt000000000000000000001"), ObjectId("plt000000000000000000002"), ObjectId("plt000000000000000000003")], genre_ids: [ObjectId("gen000000000000000000003")], is_digital: false },
  { title: "Spider-Man 2",             description: "Пригоди Людини-Павука", release_date: new Date("2023-10-20"), age_rating: "16+", price: 1999, stock_qty: 15, publisher_id: ObjectId("pub000000000000000000001"), platform_ids: [ObjectId("plt000000000000000000001")], genre_ids: [ObjectId("gen000000000000000000002")], is_digital: false }
]);

// Клієнти
db.customers.insertMany([
  { first_name: "Денис",   last_name: "Калиниченко", email: "kalynychenko@gmail.com", phone: "+380501111111", birth_date: new Date("1998-07-15"), wishlist: [] },
  { first_name: "Юлія",    last_name: "Остапенко",   email: "ostapenko@ukr.net",      phone: "+380672222222", birth_date: new Date("2001-03-22"), wishlist: [] }
]);

// Замовлення
db.orders.insertOne({
  customer_id:  db.customers.findOne({ last_name: "Калиниченко" })._id,
  order_date:   new Date("2024-05-18"),
  status:       "paid",
  items: [
    { game_id: db.games.findOne({ title: "The Witcher 3: Wild Hunt" })._id, game_title: "The Witcher 3", quantity: 1, unit_price: 799 }
  ],
  total_amount: 799
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти ігри для PS5
db.games.find({ platform_ids: ObjectId("plt000000000000000000001") });

// Знайти ігри жанру RPG відсортовані за ціною
db.games.find({ genre_ids: ObjectId("gen000000000000000000001") }).sort({ price: 1 });

// Додати гру до вішліста
db.customers.updateOne(
  { email: "ostapenko@ukr.net" },
  { $addToSet: { wishlist: db.games.findOne({ title: "Spider-Man 2" })._id } }
);

// Зменшити stock_qty після продажу
db.games.updateOne({ title: "The Witcher 3: Wild Hunt" }, { $inc: { stock_qty: -1 } });

// Знайти ігри з низьким залишком
db.games.find({ stock_qty: { $lt: 10 }, is_digital: false }, { title: 1, stock_qty: 1 });
```

---

## 3. Агрегаційні запити

```js
// Продажі по жанрах
db.orders.aggregate([
  { $unwind: "$items" },
  { $lookup: { from: "games", localField: "items.game_id", foreignField: "_id", as: "game" } },
  { $unwind: "$game" },
  { $unwind: "$game.genre_ids" },
  { $group: { _id: "$game.genre_ids", total_sold: { $sum: "$items.quantity" }, revenue: { $sum: "$items.unit_price" } } },
  { $lookup: { from: "genres", localField: "_id", foreignField: "_id", as: "genre" } },
  { $unwind: "$genre" },
  { $project: { "genre.name": 1, total_sold: 1, revenue: 1 } },
  { $sort: { revenue: -1 } }
]);

// Найпопулярніші ігри
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: { _id: "$items.game_id", times_sold: { $sum: "$items.quantity" }, revenue: { $sum: "$items.unit_price" } } },
  { $sort: { times_sold: -1 } },
  { $limit: 5 },
  { $lookup: { from: "games", localField: "_id", foreignField: "_id", as: "game" } },
  { $unwind: "$game" },
  { $project: { "game.title": 1, times_sold: 1, revenue: 1 } }
]);

// Ігри, які найчастіше додають у вішліст
db.customers.aggregate([
  { $unwind: "$wishlist" },
  { $group: { _id: "$wishlist", wishlist_count: { $sum: 1 } } },
  { $sort: { wishlist_count: -1 } },
  { $limit: 5 },
  { $lookup: { from: "games", localField: "_id", foreignField: "_id", as: "game" } },
  { $unwind: "$game" },
  { $project: { "game.title": 1, wishlist_count: 1 } }
]);
```
