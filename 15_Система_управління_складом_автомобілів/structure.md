# Структура БД: Система управління складом автомобілів

## Колекції

### brands
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Марка (Toyota, BMW...) |
| country | String | ні | Країна виробника |

### carmodels
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Модель (Camry, X5...) |
| brand_id | ObjectId | так | Марка |
| body_type | String | ні | sedan / suv / hatchback / coupe / pickup / minivan |
| engine_volume | Number | ні | Об'єм двигуна (л) |
| fuel_type | String | ні | petrol / diesel / electric / hybrid |

### cars
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| vin | String | так | VIN-код (унікальний) |
| model_id | ObjectId | так | Модель автомобіля |
| year | Number | так | Рік випуску |
| color | String | ні | Колір |
| mileage | Number | ні | Пробіг (км) |
| price | Number | так | Ціна |
| status | String | ні | available / reserved / sold / service |
| features | String[] | ні | Комплектація (клімат, шкіра...) |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | ні | Email (унікальний) |
| phone | String | ні | Телефон |
| passport_no | String | ні | Паспорт |
| address | String | ні | Адреса |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| position | String | ні | salesperson / mechanic / manager |
| email | String | ні | Email |
| hired_at | Date | ні | Дата прийому |

### sales
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| car_id | ObjectId | так | Автомобіль |
| customer_id | ObjectId | так | Покупець |
| employee_id | ObjectId | ні | Менеджер з продажів |
| sale_date | Date | ні | Дата продажу |
| sale_price | Number | так | Ціна продажу |
| payment_type | String | ні | cash / loan / leasing |

### servicerecords
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| car_id | ObjectId | так | Автомобіль |
| mechanic_id | ObjectId | ні | Механік |
| date | Date | ні | Дата обслуговування |
| description | String | ні | Опис робіт |
| cost | Number | ні | Вартість |
| parts_used | Array | ні | **Вбудовані** запчастини |

---

## Зв'язки між колекціями

```
brands       ──(1:N)──>  carmodels      (carmodels.brand_id)
carmodels    ──(1:N)──>  cars           (cars.model_id)
customers    ──(1:N)──>  sales          (sales.customer_id)
cars         ──(1:N)──>  sales          (sales.car_id)
employees    ──(1:N)──>  sales          (sales.employee_id)
cars         ──(1:N)──>  servicerecords (servicerecords.car_id)
employees    ──(1:N)──>  servicerecords (servicerecords.mechanic_id)
servicerecords ──(1:N)─> PartsUsed[]   (вбудований: servicerecords.parts_used[])
```
