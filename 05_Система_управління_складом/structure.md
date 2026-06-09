# Структура БД: Система управління складом

## Колекції

### categories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва категорії |
| parent_id | ObjectId | ні | Батьківська категорія (ієрархія) |

### suppliers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва постачальника |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| address | String | ні | Адреса |
| contact_person | String | ні | Контактна особа |

### products
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| sku | String | так | Артикул (унікальний) |
| name | String | так | Назва товару |
| description | String | ні | Опис |
| unit | String | ні | Одиниця виміру (шт, кг, л) |
| category_id | ObjectId | ні | Посилання на категорію |
| supplier_id | ObjectId | ні | Посилання на постачальника |

### warehouses
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва складу |
| address | String | ні | Адреса |
| capacity | Number | ні | Ємність |

### inventories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| warehouse_id | ObjectId | так | Посилання на склад |
| product_id | ObjectId | так | Посилання на товар |
| quantity | Number | так | Кількість на складі |
| min_quantity | Number | ні | Мінімальний поріг |
| updated_at | Date | ні | Дата оновлення |

### orders
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| order_type | String | так | incoming / outgoing |
| supplier_id | ObjectId | ні | Постачальник (для incoming) |
| warehouse_id | ObjectId | так | Склад |
| order_date | Date | ні | Дата замовлення |
| status | String | ні | pending / approved / completed / cancelled |
| items | Array | ні | **Вбудовані** позиції замовлення |

---

## Зв'язки між колекціями

```
categories  ──(1:N)──>  products     (products.category_id)
categories  ──(1:N)──>  categories   (self-reference: parent_id)
suppliers   ──(1:N)──>  products     (products.supplier_id)
warehouses  ──(1:N)──>  inventories  (inventories.warehouse_id)
products    ──(1:N)──>  inventories  (inventories.product_id)
warehouses  ──(1:N)──>  orders       (orders.warehouse_id)
suppliers   ──(1:N)──>  orders       (orders.supplier_id)
orders      ──(1:N)──>  OrderItem[]  (вбудований: orders.items[])
```

---

## Стратегія зберігання

| Рішення | Причина |
|---------|---------|
| `inventory` — окрема колекція | Потрібен індекс по (warehouse, product) для швидкого пошуку залишків |
| `items[]` вбудовані в `orders` | Позиції не існують поза замовленням |
| `min_quantity` у `inventory` | Дозволяє автоматичний моніторинг низьких залишків |
