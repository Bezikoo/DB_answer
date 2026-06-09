# Структура БД: Система управління готелем

## Колекції

### roomtypes
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Тип номеру (single, double, suite) |
| description | String | ні | Опис |
| price_per_night | Number | так | Ціна за ніч |
| max_guests | Number | так | Максимальна кількість гостей |

### rooms
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| room_number | String | так | Номер кімнати (унікальний) |
| floor | Number | ні | Поверх |
| room_type_id | ObjectId | так | Посилання на тип номеру |
| status | String | ні | available / occupied / maintenance |

### guests
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | ні | Email (унікальний) |
| phone | String | ні | Телефон |
| passport_no | String | ні | Номер паспорта (унікальний) |
| nationality | String | ні | Громадянство |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| position | String | так | Посада |
| email | String | ні | Email (унікальний) |
| hired_at | Date | ні | Дата прийому |

### reservations
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| guest_id | ObjectId | так | Посилання на гостя |
| room_id | ObjectId | так | Посилання на номер |
| employee_id | ObjectId | ні | Хто оформив |
| check_in | Date | так | Дата заїзду |
| check_out | Date | так | Дата виїзду |
| status | String | ні | confirmed / checked_in / checked_out / cancelled |
| services | Array | ні | **Вбудовані** послуги |
| services[].name | String | так | Назва послуги |
| services[].price | Number | так | Вартість |
| services[].quantity | Number | ні | Кількість |
| services[].date | Date | ні | Дата надання |
| total_cost | Number | ні | Загальна вартість |

---

## Зв'язки між колекціями

```
roomtypes    ──(1:N)──>  rooms          (rooms.room_type_id)
guests       ──(1:N)──>  reservations   (reservations.guest_id)
rooms        ──(1:N)──>  reservations   (reservations.room_id)
employees    ──(1:N)──>  reservations   (reservations.employee_id)
reservations ──(1:N)──>  ServiceLine[]  (вбудований: reservations.services[])
```

---

## Стратегія зберігання

| Рішення | Причина |
|---------|---------|
| `services[]` вбудовані у `reservations` | Послуги прив'язані до конкретного бронювання; читаються разом |
| `room.status` — денормалізація | Швидкий пошук вільних номерів без JOIN |
| `total_cost` — денормалізація | Уникає повторного підрахунку при перегляді бронювань |
