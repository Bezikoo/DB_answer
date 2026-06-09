# Структура БД: Мережа соціальних зв'язків

## Колекції

### users
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| username | String | так | Нік (унікальний) |
| email | String | так | Email (унікальний) |
| password_hash | String | так | Хеш пароля |
| full_name | String | ні | Повне ім'я |
| bio | String | ні | Опис профілю |
| avatar_url | String | ні | URL аватарки |
| created_at | Date | ні | Дата реєстрації |
| friend_ids | ObjectId[] | ні | Масив друзів (self-reference M:N) |

### posts
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| author_id | ObjectId | так | Автор публікації |
| content | String | так | Текст публікації |
| media_urls | String[] | ні | Масив посилань на медіа |
| created_at | Date | ні | Дата публікації |
| likes_count | Number | ні | Лічильник лайків (денормалізація) |
| liked_by | ObjectId[] | ні | Хто вподобав (для перевірки дублів) |
| comments | Array | ні | **Вбудовані** коментарі |
| comments[].author_id | ObjectId | так | Автор коментаря |
| comments[].text | String | так | Текст коментаря |
| comments[].created_at | Date | ні | Дата коментаря |

### messages
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| sender_id | ObjectId | так | Відправник |
| receiver_id | ObjectId | так | Отримувач |
| text | String | так | Текст повідомлення |
| sent_at | Date | ні | Дата відправки |
| is_read | Boolean | ні | Прочитано (за замовч. false) |

### groups
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва групи |
| description | String | ні | Опис |
| created_by | ObjectId | так | Творець групи |
| created_at | Date | ні | Дата створення |
| members | Array | ні | **Вбудований** список учасників |
| members[].user_id | ObjectId | ні | Учасник |
| members[].role | String | ні | admin / member |
| members[].joined_at | Date | ні | Дата вступу |

---

## Зв'язки між колекціями

```
users   ──(M:N)──>  users     (users.friend_ids[], self-reference)
users   ──(1:N)──>  posts     (posts.author_id)
users   ──(M:N)──>  posts     (posts.liked_by[])
posts   ──(1:N)──>  Comment[] (вбудований: posts.comments[])
users   ──(1:N)──>  messages  (messages.sender_id / receiver_id)
users   ──(1:N)──>  groups    (groups.created_by)
users   ──(M:N)──>  groups    (вбудований: groups.members[])
```

---

## Стратегія зберігання

| Рішення | Причина |
|---------|---------|
| `comments` вбудовані у `posts` | Коментарі не мають сенсу без поста; зазвичай < 1000 |
| `liked_by[]` у `posts` | Швидка перевірка чи поточний user вже лайкнув |
| `members[]` вбудовані у `groups` | Склад групи завжди читається разом із групою |
| `messages` — окрема колекція | Великий обсяг; потрібна пагінація; між двома users |
