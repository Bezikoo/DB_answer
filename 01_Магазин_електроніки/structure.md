# Структура БД: Магазин електроніки

## Колекції

### categories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва категорії |
| parent_id | ObjectId | ні | Посилання на батьківську категорію (ієрархія) |

### suppliers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва постачальника |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| address | String | ні | Адреса |

### products
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва продукту |
| description | String | ні | Опис |
| price | Number | так | Ціна |
| stock_qty | Number | ні | Кількість на складі (за замовч. 0) |
| category_id | ObjectId | так | Посилання на категорію |
| supplier_id | ObjectId | так | Посилання на постачальника |
| specs | Map\<String\> | ні | Технічні характеристики |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| address | String | ні | Адреса |
| registered_at | Date | ні | Дата реєстрації |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| position | String | ні | Посада |
| email | String | ні | Email (унікальний) |
| hired_at | Date | ні | Дата прийому на роботу |

### orders
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| customer_id | ObjectId | так | Посилання на клієнта |
| employee_id | ObjectId | ні | Посилання на працівника |
| order_date | Date | ні | Дата замовлення |
| status | String | ні | pending / confirmed / shipped / delivered / cancelled |
| items | Array | ні | **Вбудований масив** рядків замовлення |
| items[].product_id | ObjectId | так | Продукт |
| items[].product_name | String | ні | Назва (денормалізація) |
| items[].quantity | Number | так | Кількість |
| items[].unit_price | Number | так | Ціна за одиницю |
| total_amount | Number | ні | Загальна сума |

---

## Зв'язки між колекціями

```
categories  ──(1:N)──>  products        (products.category_id)
categories  ──(1:N)──>  categories      (categories.parent_id, self-ref)
suppliers   ──(1:N)──>  products        (products.supplier_id)
customers   ──(1:N)──>  orders          (orders.customer_id)
employees   ──(1:N)──>  orders          (orders.employee_id)
orders      ──(1:N)──>  OrderItem[]     (вбудований масив orders.items)
products    ──(ref)───  OrderItem       (items[].product_id)
```

---

## Стратегія зберігання

| Рішення | Причина |
|---------|---------|
| `OrderItem` — вбудований у `orders` | Рядки замовлення не існують поза замовленням, завжди читаються разом |
| `specs` — Map у `products` | Характеристики різняться для кожного типу техніки (гнучка схема) |
| `product_name` у `items` — денормалізація | Зберігає назву на момент замовлення; назва продукту може змінитися |
| `categories.parent_id` — self-reference | Дозволяє необмежену ієрархію категорій |
