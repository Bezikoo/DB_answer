# Структура БД: Система управління авіакомпанією

## Колекції

### airports
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| iata_code | String | так | Код IATA (унікальний, напр. KBP) |
| name | String | так | Назва аеропорту |
| city | String | так | Місто |
| country | String | так | Країна |

### airplanes
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| tail_number | String | так | Бортовий номер (унікальний) |
| model | String | так | Модель (Boeing 737, Airbus A320) |
| total_seats | Number | так | Кількість місць |
| manufacturer | String | ні | Виробник |
| year | Number | ні | Рік випуску |

### crewmembers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| role | String | ні | pilot / co_pilot / flight_attendant / engineer |
| license_no | String | ні | Номер ліцензії |
| email | String | ні | Email (унікальний) |

### flights
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| flight_number | String | так | Номер рейсу (напр. PS101) |
| airplane_id | ObjectId | так | Літак |
| origin_id | ObjectId | так | Аеропорт вильоту |
| destination_id | ObjectId | так | Аеропорт прильоту |
| departure_time | Date | так | Час відправлення |
| arrival_time | Date | так | Час прильоту |
| status | String | ні | scheduled / boarding / departed / arrived / cancelled |
| crew_ids | ObjectId[] | ні | Масив екіпажу |

### passengers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | ні | Email (унікальний) |
| phone | String | ні | Телефон |
| passport_no | String | ні | Номер паспорта (унікальний) |
| nationality | String | ні | Громадянство |

### tickets
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| passenger_id | ObjectId | так | Пасажир |
| flight_id | ObjectId | так | Рейс |
| seat_number | String | ні | Місце (напр. 14A) |
| class | String | ні | economy / business / first |
| price | Number | так | Ціна квитка |
| booked_at | Date | ні | Дата бронювання |
| status | String | ні | booked / checked_in / boarded / cancelled |
| baggage | Array | ні | **Вбудований** багаж |
| baggage[].weight_kg | Number | ні | Вага |
| baggage[].type | String | ні | carry_on / checked |

---

## Зв'язки між колекціями

```
airports    ──(1:N)──>  flights     (flights.origin_id / destination_id)
airplanes   ──(1:N)──>  flights     (flights.airplane_id)
crewmembers ──(M:N)──>  flights     (flights.crew_ids[])
passengers  ──(1:N)──>  tickets     (tickets.passenger_id)
flights     ──(1:N)──>  tickets     (tickets.flight_id)
tickets     ──(1:N)──>  Baggage[]   (вбудований: tickets.baggage[])
```
