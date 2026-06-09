# Структура БД: Система управління кафе

## Колекції

### categories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва категорії (Кава, Десерти...) |
| emoji | String | ні | Емодзі для інтерфейсу |

### ingredients
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва інгредієнту |
| unit | String | ні | Одиниця виміру |
| stock_qty | Number | ні | Залишок |
| cost_per_unit | Number | ні | Собівартість за одиницю |

### menuitems
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва позиції |
| description | String | ні | Опис |
| price | Number | так | Ціна |
| category_id | ObjectId | ні | Категорія |
| is_available | Boolean | ні | В наявності |
| prep_time_min | Number | ні | Час приготування (хв) |
| ingredients | Array | ні | **Вбудовані** інгредієнти |

### tables
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| table_number | Number | так | Номер столика (унікальний) |
| seats | Number | так | Кількість місць |
| status | String | ні | free / occupied |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| role | String | ні | barista / waiter / cook / manager |
| phone | String | ні | Телефон |
| hired_at | Date | ні | Дата прийому |

### orders
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| table_id | ObjectId | ні | Столик (null = на винос) |
| employee_id | ObjectId | ні | Касир/офіціант |
| type | String | ні | dine_in / takeaway |
| items | Array | ні | **Вбудовані** позиції замовлення |
| total | Number | ні | Сума |
| status | String | ні | open / ready / paid / cancelled |
| created_at | Date | ні | Час замовлення |

---

## Зв'язки між колекціями

```
categories   ──(1:N)──>  menuitems   (menuitems.category_id)
ingredients  ──(ref)───  menuitems   (menuitems.ingredients[].ingredient_id)
tables       ──(1:N)──>  orders      (orders.table_id)
employees    ──(1:N)──>  orders      (orders.employee_id)
orders       ──(1:N)──>  OrderItem[] (вбудований: orders.items[])
```
