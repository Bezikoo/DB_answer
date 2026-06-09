# Запити та дані: Мережа соціальних зв'язків

## 1. Заповнення даними

```js
// Користувачі
db.users.insertMany([
  { _id: ObjectId("usr000000000000000000001"), username: "oleh_k",   email: "oleh@mail.com",   password_hash: "$2b$10$abc1", full_name: "Олег Кравець",    bio: "Розробник",  created_at: new Date("2023-01-10"), friend_ids: [] },
  { _id: ObjectId("usr000000000000000000002"), username: "maria_i",  email: "maria@mail.com",  password_hash: "$2b$10$abc2", full_name: "Марія Іваненко",  bio: "Дизайнер",   created_at: new Date("2023-02-20"), friend_ids: [] },
  { _id: ObjectId("usr000000000000000000003"), username: "vasyl_m",  email: "vasyl@mail.com",  password_hash: "$2b$10$abc3", full_name: "Василь Мельник",  bio: "Фотограф",   created_at: new Date("2023-03-15"), friend_ids: [] }
]);

// Додати друзів
db.users.updateOne({ _id: ObjectId("usr000000000000000000001") }, { $push: { friend_ids: ObjectId("usr000000000000000000002") } });
db.users.updateOne({ _id: ObjectId("usr000000000000000000002") }, { $push: { friend_ids: ObjectId("usr000000000000000000001") } });

// Пости
db.posts.insertMany([
  {
    author_id: ObjectId("usr000000000000000000001"),
    content: "Привіт усім! Перший пост у новій мережі.",
    media_urls: [],
    created_at: new Date("2024-04-01"),
    likes_count: 2,
    liked_by: [ObjectId("usr000000000000000000002"), ObjectId("usr000000000000000000003")],
    comments: [
      { author_id: ObjectId("usr000000000000000000002"), text: "Вітаємо!", created_at: new Date("2024-04-01T10:05:00") }
    ]
  },
  {
    author_id: ObjectId("usr000000000000000000002"),
    content: "Нові проекти, нові ідеї!",
    media_urls: ["https://cdn.example.com/img1.jpg"],
    created_at: new Date("2024-04-05"),
    likes_count: 1,
    liked_by: [ObjectId("usr000000000000000000001")],
    comments: []
  }
]);

// Повідомлення
db.messages.insertMany([
  { sender_id: ObjectId("usr000000000000000000001"), receiver_id: ObjectId("usr000000000000000000002"), text: "Привіт, як справи?", sent_at: new Date("2024-04-10"), is_read: true },
  { sender_id: ObjectId("usr000000000000000000002"), receiver_id: ObjectId("usr000000000000000000001"), text: "Все добре, дякую!", sent_at: new Date("2024-04-10T10:02:00"), is_read: false }
]);

// Групи
db.groups.insertOne({
  name: "JavaScript Developers UA",
  description: "Спільнота JS розробників України",
  created_by: ObjectId("usr000000000000000000001"),
  created_at: new Date("2024-01-01"),
  members: [
    { user_id: ObjectId("usr000000000000000000001"), role: "admin",  joined_at: new Date("2024-01-01") },
    { user_id: ObjectId("usr000000000000000000002"), role: "member", joined_at: new Date("2024-01-15") }
  ]
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти пости користувача, відсортовані за датою
db.posts.find({ author_id: ObjectId("usr000000000000000000001") }).sort({ created_at: -1 });

// Поставити лайк (якщо ще не лайкнув)
db.posts.updateOne(
  { _id: ObjectId("..."), liked_by: { $ne: ObjectId("usr000000000000000000003") } },
  { $push: { liked_by: ObjectId("usr000000000000000000003") }, $inc: { likes_count: 1 } }
);

// Додати коментар до поста
db.posts.updateOne(
  { _id: ObjectId("...") },
  { $push: { comments: { author_id: ObjectId("usr000000000000000000003"), text: "Цікаво!", created_at: new Date() } } }
);

// Позначити повідомлення як прочитане
db.messages.updateMany(
  { receiver_id: ObjectId("usr000000000000000000001"), is_read: false },
  { $set: { is_read: true } }
);

// Видалити пост
db.posts.deleteOne({ _id: ObjectId("...") });
```

---

## 3. Агрегаційні запити

```js
// Стрічка новин: пости від друзів користувача
const user = db.users.findOne({ username: "oleh_k" });
db.posts.aggregate([
  { $match: { author_id: { $in: user.friend_ids } } },
  { $sort: { created_at: -1 } },
  { $limit: 20 },
  { $lookup: { from: "users", localField: "author_id", foreignField: "_id", as: "author" } },
  { $unwind: "$author" },
  { $project: { content: 1, created_at: 1, likes_count: 1, "author.username": 1, "author.full_name": 1 } }
]);

// Топ-5 найактивніших авторів (за кількістю постів)
db.posts.aggregate([
  { $group: { _id: "$author_id", posts_count: { $sum: 1 } } },
  { $sort: { posts_count: -1 } },
  { $limit: 5 },
  { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
  { $unwind: "$user" },
  { $project: { "user.username": 1, "user.full_name": 1, posts_count: 1 } }
]);

// Непрочитані повідомлення для користувача
db.messages.aggregate([
  { $match: { receiver_id: ObjectId("usr000000000000000000001"), is_read: false } },
  { $lookup: { from: "users", localField: "sender_id", foreignField: "_id", as: "sender" } },
  { $unwind: "$sender" },
  { $project: { text: 1, sent_at: 1, "sender.username": 1 } }
]);
```
