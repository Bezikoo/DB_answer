# Структура БД: Система управління магазину відеоігор

## Колекції

### platforms
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва платформи (PS5, Xbox, PC...) |
| manufacturer | String | ні | Виробник |

### genres
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва жанру (RPG, FPS, ...) |

### publishers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва видавця |
| country | String | ні | Країна |
| website | String | ні | Сайт |

### games
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| title | String | так | Назва гри |
| description | String | ні | Опис |
| release_date | Date | ні | Дата виходу |
| age_rating | String | ні | 3+ / 7+ / 12+ / 16+ / 18+ |
| price | Number | так | Ціна |
| stock_qty | Number | ні | Кількість фізичних копій |
| publisher_id | ObjectId | ні | Видавець |
| platform_ids | ObjectId[] | ні | Платформи (M:N) |
| genre_ids | ObjectId[] | ні | Жанри (M:N) |
| is_digital | Boolean | ні | Цифрова версія |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| birth_date | Date | ні | Дата народження (для вікового обмеження) |
| wishlist | ObjectId[] | ні | Список бажань (M:N з games) |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| position | String | ні | Посада |
| hired_at | Date | ні | Дата прийому |

### orders
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| customer_id | ObjectId | так | Покупець |
| employee_id | ObjectId | ні | Касир |
| order_date | Date | ні | Дата |
| status | String | ні | pending / paid / shipped / delivered / cancelled |
| items | Array | ні | **Вбудовані** позиції |
| total_amount | Number | ні | Сума |

---

## Зв'язки між колекціями

```
publishers  ──(1:N)──>  games      (games.publisher_id)
platforms   ──(M:N)──>  games      (games.platform_ids[])
genres      ──(M:N)──>  games      (games.genre_ids[])
customers   ──(M:N)──>  games      (customers.wishlist[])
customers   ──(1:N)──>  orders     (orders.customer_id)
employees   ──(1:N)──>  orders     (orders.employee_id)
orders      ──(1:N)──>  OrderItem  (вбудований: orders.items[])
```
