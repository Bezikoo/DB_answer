# Структура БД: Система управління складом продуктів харчування

## Колекції

### categories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва категорії |
| description | String | ні | Опис |
| parent_id | ObjectId | ні | Батьківська категорія |

### suppliers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва постачальника |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| address | String | ні | Адреса |
| contact_person | String | ні | Контактна особа |
| license_no | String | ні | Ліцензія |

### products
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва продукту |
| sku | String | так | Артикул (унікальний) |
| category_id | ObjectId | ні | Категорія |
| supplier_id | ObjectId | ні | Постачальник |
| unit | String | ні | Одиниця (кг, л, шт) |
| price_per_unit | Number | ні | Ціна |
| storage_temp_c | Number | ні | Температура зберігання (°C) |
| shelf_life_days | Number | ні | Термін придатності (днів) |

### warehouses
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва складу |
| address | String | ні | Адреса |
| temp_zone | String | ні | ambient / chilled / frozen |
| capacity_kg | Number | ні | Ємність (кг) |

### inventories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| warehouse_id | ObjectId | так | Склад |
| product_id | ObjectId | так | Продукт |
| quantity | Number | так | Кількість |
| expiry_date | Date | ні | Дата закінчення терміну придатності |
| batch_no | String | ні | Номер партії |
| received_at | Date | ні | Дата отримання |
| min_threshold | Number | ні | Мінімальний залишок |

### supplyorders
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| supplier_id | ObjectId | так | Постачальник |
| warehouse_id | ObjectId | так | Склад отримання |
| order_date | Date | ні | Дата замовлення |
| status | String | ні | pending / delivered / cancelled |
| items | Array | ні | **Вбудовані** позиції |

### expiryalerts
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| product_id | ObjectId | так | Продукт |
| warehouse_id | ObjectId | так | Склад |
| expiry_date | Date | так | Дата закінчення терміну |
| quantity | Number | ні | Кількість |
| alert_sent | Boolean | ні | Сповіщення надіслано |
| created_at | Date | ні | Дата створення |

---

## Зв'язки між колекціями

```
categories  ──(1:N)──>  products        (products.category_id)
categories  ──(1:N)──>  categories      (self-reference: parent_id)
suppliers   ──(1:N)──>  products        (products.supplier_id)
warehouses  ──(1:N)──>  inventories     (inventories.warehouse_id)
products    ──(1:N)──>  inventories     (inventories.product_id)
suppliers   ──(1:N)──>  supplyorders    (supplyorders.supplier_id)
warehouses  ──(1:N)──>  supplyorders    (supplyorders.warehouse_id)
products    ──(1:N)──>  expiryalerts    (expiryalerts.product_id)
warehouses  ──(1:N)──>  expiryalerts    (expiryalerts.warehouse_id)
```
