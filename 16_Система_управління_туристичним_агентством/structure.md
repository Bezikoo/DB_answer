# Структура БД: Система управління туристичного агентства

## Колекції

### destinations
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| country | String | так | Країна |
| city | String | так | Місто |
| description | String | ні | Опис напрямку |
| climate | String | ні | Клімат |
| best_months | String[] | ні | Найкращі місяці для відвідування |

### hotels
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва готелю |
| destination_id | ObjectId | так | Напрямок |
| stars | Number | ні | Зірковість (1–5) |
| address | String | ні | Адреса |
| amenities | String[] | ні | Зручності (басейн, SPA...) |
| price_per_night | Number | ні | Ціна за ніч |

### tours
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва туру |
| description | String | ні | Опис |
| destination_id | ObjectId | так | Напрямок |
| hotel_id | ObjectId | ні | Готель |
| duration_days | Number | так | Тривалість (днів) |
| price | Number | так | Ціна на особу |
| departure_date | Date | так | Дата виїзду |
| return_date | Date | так | Дата повернення |
| max_tourists | Number | ні | Максимум туристів |
| includes | String[] | ні | Що включено (переліт, харч...) |
| transport_type | String | ні | plane / bus / train / ship |

### guides
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| languages | String[] | ні | Мови |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| experience_years | Number | ні | Досвід (роки) |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| passport_no | String | ні | Паспорт |
| birth_date | Date | ні | Дата народження |

### bookings
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| customer_id | ObjectId | так | Клієнт |
| tour_id | ObjectId | так | Тур |
| guide_id | ObjectId | ні | Гід |
| booked_at | Date | ні | Дата бронювання |
| tourists_count | Number | ні | Кількість туристів |
| total_price | Number | ні | Загальна вартість |
| status | String | ні | pending / confirmed / paid / cancelled |
| payments | Array | ні | **Вбудовані** платежі |
| payments[].amount | Number | ні | Сума |
| payments[].paid_at | Date | ні | Дата |
| payments[].method | String | ні | cash / card / bank_transfer |

---

## Зв'язки між колекціями

```
destinations ──(1:N)──>  hotels     (hotels.destination_id)
destinations ──(1:N)──>  tours      (tours.destination_id)
hotels       ──(1:N)──>  tours      (tours.hotel_id)
customers    ──(1:N)──>  bookings   (bookings.customer_id)
tours        ──(1:N)──>  bookings   (bookings.tour_id)
guides       ──(1:N)──>  bookings   (bookings.guide_id)
bookings     ──(1:N)──>  Payment[]  (вбудований: bookings.payments[])
```
