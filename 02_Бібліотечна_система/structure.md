# Структура БД: Бібліотечна система

## Колекції

### authors
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| birth_date | Date | ні | Дата народження |
| nationality | String | ні | Національність |

### genres
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва жанру (унікальна) |

### books
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| title | String | так | Назва книги |
| isbn | String | ні | ISBN (унікальний) |
| published_year | Number | ні | Рік видання |
| total_copies | Number | ні | Загальна кількість примірників |
| available_copies | Number | ні | Доступних примірників |
| genre_id | ObjectId | ні | Посилання на жанр |
| author_ids | ObjectId[] | ні | Масив посилань на авторів (M:N) |

### members
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | ні | Email (унікальний) |
| phone | String | ні | Телефон |
| registered_at | Date | ні | Дата реєстрації |
| membership_status | String | ні | active / expired / suspended |

### librarians
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | ні | Email (унікальний) |
| hired_at | Date | ні | Дата прийому |

### loans
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| book_id | ObjectId | так | Посилання на книгу |
| member_id | ObjectId | так | Посилання на читача |
| librarian_id | ObjectId | так | Посилання на бібліотекаря |
| loan_date | Date | ні | Дата видачі |
| due_date | Date | так | Дата повернення |
| return_date | Date | ні | Фактична дата повернення |
| fine_amount | Number | ні | Штраф за прострочення |

### reservations
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| book_id | ObjectId | так | Посилання на книгу |
| member_id | ObjectId | так | Посилання на читача |
| reserved_at | Date | ні | Дата резервації |
| status | String | ні | active / fulfilled / cancelled |

---

## Зв'язки між колекціями

```
genres       ──(1:N)──>  books            (books.genre_id)
authors      ──(M:N)──>  books            (books.author_ids[])
books        ──(1:N)──>  loans            (loans.book_id)
members      ──(1:N)──>  loans            (loans.member_id)
librarians   ──(1:N)──>  loans            (loans.librarian_id)
books        ──(1:N)──>  reservations     (reservations.book_id)
members      ──(1:N)──>  reservations     (reservations.member_id)
```

---

## Стратегія зберігання

| Рішення | Причина |
|---------|---------|
| `author_ids[]` у `books` | Книга може мати кількох авторів; автори існують незалежно |
| `loans` / `reservations` — окремі колекції | Велика кількість записів, потрібна незалежна адресація |
| `available_copies` у `books` | Денормалізований лічильник для швидкого пошуку доступних книг |
