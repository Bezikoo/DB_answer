# Структура БД: Система управління рестораном

## Колекції

### categories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва категорії меню |

### ingredients
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва інгредієнту |
| unit | String | ні | Одиниця (г, мл, шт) |
| stock_qty | Number | ні | Залишок на кухні |

### menuitems
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва страви |
| description | String | ні | Опис |
| price | Number | так | Ціна |
| category_id | ObjectId | ні | Категорія |
| is_available | Boolean | ні | Доступна зараз |
| ingredients | Array | ні | **Вбудовані** інгредієнти |
| ingredients[].ingredient_id | ObjectId | ні | Посилання на інгредієнт |
| ingredients[].quantity | Number | ні | Кількість |

### tables
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| table_number | Number | так | Номер столика (унікальний) |
| capacity | Number | так | Кількість місць |
| status | String | ні | free / occupied / reserved |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| role | String | ні | waiter / chef / manager / cashier |
| phone | String | ні | Телефон |
| hired_at | Date | ні | Дата прийому |

### orders
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| table_id | ObjectId | так | Столик |
| waiter_id | ObjectId | так | Офіціант |
| created_at | Date | ні | Час замовлення |
| status | String | ні | open / preparing / served / paid / cancelled |
| items | Array | ні | **Вбудовані** позиції |
| items[].menu_item_id | ObjectId | так | Страва |
| items[].item_name | String | ні | Назва (денормалізація) |
| items[].quantity | Number | так | Кількість |
| items[].unit_price | Number | так | Ціна |
| items[].special_notes | String | ні | Побажання |
| total_amount | Number | ні | Сума |

### reservations
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| guest_name | String | так | Ім'я гостя |
| phone | String | ні | Телефон |
| table_id | ObjectId | ні | Заброньований столик |
| date_time | Date | так | Дата та час бронювання |
| guests_count | Number | ні | Кількість гостей |
| status | String | ні | confirmed / cancelled / completed |

---

## Зв'язки між колекціями

```
categories  ──(1:N)──>  menuitems     (menuitems.category_id)
ingredients ──(ref)───  menuitems     (menuitems.ingredients[].ingredient_id)
tables      ──(1:N)──>  orders        (orders.table_id)
employees   ──(1:N)──>  orders        (orders.waiter_id)
orders      ──(1:N)──>  OrderItem[]   (вбудований: orders.items[])
tables      ──(1:N)──>  reservations  (reservations.table_id)
```
